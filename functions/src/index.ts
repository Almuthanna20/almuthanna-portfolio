import * as admin from 'firebase-admin';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as crypto from 'crypto';

admin.initializeApp();
const db = admin.firestore();

function hashVisitor(rawToken: string, ip: string): string {
  return crypto.createHash('sha256').update(`${rawToken}::${ip}`).digest('hex');
}

function emptyDistribution(): Record<'1' | '2' | '3' | '4' | '5', number> {
  return { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
}

async function recalculateProjectRatingSummary(projectId: string) {
  const snapshot = await db
    .collection('ratings')
    .where('projectId', '==', projectId)
    .where('isHidden', '==', false)
    .get();

  const dist = emptyDistribution();
  let total = 0;
  let count = 0;

  snapshot.forEach((doc) => {
    const score = Number(doc.data().score);
    if (score >= 1 && score <= 5) {
      const key = String(Math.round(score)) as '1' | '2' | '3' | '4' | '5';
      dist[key] += 1;
      total += score;
      count += 1;
    }
  });

  const average = count > 0 ? Number((total / count).toFixed(2)) : 0;

  await db.collection('projects').doc(projectId).update({
    ratingSummary: {
      average,
      count,
      distribution: dist
    }
  });

  return { average, count, distribution: dist };
}

export const submitProjectRating = onCall({ cors: true }, async (request) => {
  const { projectId, score, comment, visitorToken } = request.data as {
    projectId?: string;
    score?: number;
    comment?: string;
    visitorToken?: string;
  };

  if (!projectId || typeof projectId !== 'string') {
    throw new HttpsError('invalid-argument', 'Valid projectId is required.');
  }

  const numericScore = Number(score);
  if (!Number.isInteger(numericScore) || numericScore < 1 || numericScore > 5) {
    throw new HttpsError('invalid-argument', 'Rating score must be an integer from 1 to 5.');
  }

  const sanitizedComment = typeof comment === 'string' ? comment.trim().slice(0, 500) : '';
  const rawIp = request.rawRequest.ip || 'unknown';
  const visitorHash = hashVisitor(String(visitorToken || 'anon').slice(0, 64), rawIp);

  const projectRef = db.collection('projects').doc(projectId);
  const projectDoc = await projectRef.get();
  if (!projectDoc.exists || !projectDoc.data()?.isPublished) {
    throw new HttpsError('not-found', 'Published project not found.');
  }
  if (projectDoc.data()?.ratingsEnabled === false) {
    throw new HttpsError('failed-precondition', 'Ratings are disabled for this project.');
  }

  const existing = await db
    .collection('ratings')
    .where('projectId', '==', projectId)
    .where('visitorHash', '==', visitorHash)
    .limit(1)
    .get();

  if (!existing.empty) {
    throw new HttpsError('already-exists', 'You have already rated this project.');
  }

  const oneHourAgo = admin.firestore.Timestamp.fromMillis(Date.now() - 3600 * 1000);
  const recentRatings = await db
    .collection('ratings')
    .where('visitorHash', '==', visitorHash)
    .where('createdAt', '>=', oneHourAgo)
    .get();

  if (recentRatings.size >= 10) {
    throw new HttpsError('resource-exhausted', 'Rate limit reached. Please try again later.');
  }

  await db.collection('ratings').add({
    projectId,
    projectTitle: projectDoc.data()?.title?.en || projectId,
    score: numericScore,
    comment: sanitizedComment,
    visitorHash,
    isHidden: false,
    isFlagged: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });

  await db.collection('analytics').doc('summary').set(
    {
      totalRatings: admin.firestore.FieldValue.increment(1),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  const summary = await recalculateProjectRatingSummary(projectId);
  return { success: true, summary };
});

export const moderateProjectRating = onCall({ cors: true }, async (request) => {
  if (!request.auth || request.auth.token.admin !== true) {
    throw new HttpsError('permission-denied', 'Administrator privileges required.');
  }

  const { ratingId, action } = request.data as {
    ratingId?: string;
    action?: 'hide' | 'unhide' | 'delete';
  };

  if (!ratingId || !action) {
    throw new HttpsError('invalid-argument', 'ratingId and action are required.');
  }

  const ratingRef = db.collection('ratings').doc(ratingId);
  const ratingDoc = await ratingRef.get();
  if (!ratingDoc.exists) {
    throw new HttpsError('not-found', 'Rating not found.');
  }

  const projectId = String(ratingDoc.data()?.projectId || '');

  if (action === 'delete') {
    await ratingRef.delete();
  } else {
    await ratingRef.update({ isHidden: action === 'hide' });
  }

  const summary = projectId ? await recalculateProjectRatingSummary(projectId) : null;
  return { success: true, summary };
});

export const submitContactMessage = onCall({ cors: true }, async (request) => {
  const { name, email, subject, message, honeypot, visitorToken } = request.data as {
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
    honeypot?: string;
    visitorToken?: string;
  };

  if (honeypot && honeypot.trim().length > 0) {
    throw new HttpsError('invalid-argument', 'Invalid submission.');
  }

  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanSubject = (subject || '').trim();
  const cleanMessage = (message || '').trim();

  if (cleanName.length < 2 || cleanName.length > 100) {
    throw new HttpsError('invalid-argument', 'Name must be between 2 and 100 characters.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new HttpsError('invalid-argument', 'Valid email address is required.');
  }
  if (cleanSubject.length < 2 || cleanSubject.length > 160) {
    throw new HttpsError('invalid-argument', 'Subject must be between 2 and 160 characters.');
  }
  if (cleanMessage.length < 10 || cleanMessage.length > 4000) {
    throw new HttpsError('invalid-argument', 'Message must be between 10 and 4000 characters.');
  }

  const rawIp = request.rawRequest.ip || 'unknown';
  const senderHash = hashVisitor(String(visitorToken || 'anon').slice(0, 64), rawIp);
  const fifteenMinAgo = admin.firestore.Timestamp.fromMillis(Date.now() - 15 * 60 * 1000);
  const recent = await db
    .collection('messages')
    .where('senderHash', '==', senderHash)
    .where('createdAt', '>=', fifteenMinAgo)
    .get();

  if (recent.size >= 3) {
    throw new HttpsError('resource-exhausted', 'Too many messages sent recently. Please wait.');
  }

  const docRef = await db.collection('messages').add({
    name: cleanName,
    email: cleanEmail,
    subject: cleanSubject,
    message: cleanMessage,
    status: 'unread',
    senderHash,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });

  await db.collection('analytics').doc('summary').set(
    {
      totalMessages: admin.firestore.FieldValue.increment(1),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  return { success: true, id: docRef.id };
});

export const recordAnalyticsEvent = onCall({ cors: true }, async (request) => {
  const { type, targetId, siteRating } = request.data as {
    type?: 'site_visit' | 'unique_visit' | 'project_view' | 'category_view' | 'site_rating';
    targetId?: string;
    siteRating?: number;
  };

  if (!type) {
    throw new HttpsError('invalid-argument', 'Event type is required.');
  }

  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyRef = db.collection('analytics').doc(`daily_${todayKey}`);
  const summaryRef = db.collection('analytics').doc('summary');

  if (type === 'site_visit' || type === 'unique_visit') {
    await Promise.all([
      summaryRef.set(
        {
          totalWebsiteViews: admin.firestore.FieldValue.increment(1),
          uniqueVisitors: admin.firestore.FieldValue.increment(type === 'unique_visit' ? 1 : 0),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        },
        { merge: true }
      ),
      dailyRef.set(
        {
          date: todayKey,
          websiteViews: admin.firestore.FieldValue.increment(1),
          uniqueVisitors: admin.firestore.FieldValue.increment(type === 'unique_visit' ? 1 : 0)
        },
        { merge: true }
      )
    ]);
  } else if (type === 'project_view' && targetId) {
    const projectRef = db.collection('projects').doc(targetId);
    const snap = await projectRef.get();
    if (snap.exists && snap.data()?.isPublished) {
      await Promise.all([
        projectRef.update({ viewCount: admin.firestore.FieldValue.increment(1) }),
        summaryRef.set({ totalProjectViews: admin.firestore.FieldValue.increment(1) }, { merge: true }),
        dailyRef.set({ date: todayKey, projectViews: admin.firestore.FieldValue.increment(1) }, { merge: true })
      ]);
    }
  } else if (type === 'category_view' && targetId) {
    const catRef = db.collection('categories').doc(targetId);
    const snap = await catRef.get();
    if (snap.exists && snap.data()?.isVisible) {
      await catRef.update({ viewCount: admin.firestore.FieldValue.increment(1) });
    }
  } else if (type === 'site_rating' && typeof siteRating === 'number' && siteRating >= 1 && siteRating <= 5) {
    await summaryRef.set(
      {
        siteRatingSum: admin.firestore.FieldValue.increment(Math.round(siteRating)),
        siteRatingCount: admin.firestore.FieldValue.increment(1)
      },
      { merge: true }
    );
  }

  return { ok: true };
});

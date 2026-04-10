// Firebase Configuration
const { initializeApp } = require('firebase/app');
const { getFirestore, doc, setDoc, getDoc, updateDoc } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyAhMr4ri7rwt6AWeEbUSv-KpgtPOhXYPh8",
  authDomain: "agent-5ea2c.firebaseapp.com",
  projectId: "agent-5ea2c",
  storageBucket: "agent-5ea2c.firebasestorage.app",
  messagingSenderId: "806031349462",
  appId: "1:806031349462:web:9e9d5aab6776b6c0ec1b77",
  measurementId: "G-JKJVZP28MF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function normalizePhoneNumber(phoneNumber) {
  if (!phoneNumber || typeof phoneNumber !== 'string') return '';
  const digits = phoneNumber.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function getSafeId(phoneNumber, name) {
  const normalizedPhone = normalizePhoneNumber(phoneNumber);
  if (normalizedPhone) return normalizedPhone;
  const normalizedName = normalizePhoneNumber(name);
  if (normalizedName) return normalizedName;
  return `user_${Date.now()}`;
}

// Save or update call data in Firebase
async function saveCallData(phoneNumber, name, interest, finalInterest, conversation) {
  try {
    const safeId = getSafeId(phoneNumber, name);
    console.log(`[Firebase] Saving data for ID: ${safeId}`);
    console.log(`[Firebase] Phone: ${phoneNumber}, Name: ${name}, Interest: ${interest}, Final: ${finalInterest}`);
    console.log(`[Firebase] Conversation length: ${Array.isArray(conversation) ? conversation.length : 0}`);
    console.log(`[Firebase] Conversation data:`, JSON.stringify(conversation, null, 2));

    const docRef = doc(db, 'user', safeId);
    const docSnap = await getDoc(docRef);

    const callData = {
      phoneNumber: phoneNumber || null,
      name: name || null,
      interest: interest || null,
      final_interest: finalInterest || null,
      conversation: Array.isArray(conversation) ? conversation : [],
      timestamp: new Date().toISOString()
    };

    console.log(`[Firebase] Complete callData to save:`, JSON.stringify(callData, null, 2));

    if (docSnap.exists()) {
      // Update existing document
      await updateDoc(docRef, callData);
      console.log(`✅ Updated existing document for ${safeId}`);
    } else {
      // Create new document
      await setDoc(docRef, callData);
      console.log(`✅ Created new document for ${safeId}`);
    }

    return { success: true, message: 'Data saved successfully', id: safeId };
  } catch (error) {
    console.error('❌ Error saving to Firebase:', error);
    return { success: false, error: error.message };
  }
}

// Get user data from Firebase
async function getUserData(phoneNumber) {
  try {
    const safeId = normalizePhoneNumber(phoneNumber) || phoneNumber;
    const docRef = doc(db, 'user', safeId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { success: true, data: docSnap.data() };
    } else {
      return { success: false, message: 'No data found' };
    }
  } catch (error) {
    console.error('Error getting data from Firebase:', error);
    return { success: false, error: error.message };
  }
}

module.exports = { saveCallData, getUserData };

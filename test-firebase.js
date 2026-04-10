const { saveCallData } = require('./firebase-config');

(async () => {
  try {
    const result = await saveCallData('1234567890', 'Test User', 'Test Interest', 'interested', [{ role: 'agent', text: 'Hello' }]);
    console.log('Firebase test result:', result);
  } catch (error) {
    console.error('Firebase test error:', error);
  }
})();
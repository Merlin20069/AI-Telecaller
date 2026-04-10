// Dashboard JavaScript
let currentCallData = {
    userName: '',
    phoneNumber: '',
    interest: '',
    conversation: [],
    finalInterest: 'NA'
};

// Form submission
document.getElementById('userForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userName = document.getElementById('userName').value;
    const phoneNumber = document.getElementById('phoneNumber').value;
    const interest = document.getElementById('interest').value;
    
    currentCallData = {
        userName,
        phoneNumber,
        interest,
        conversation: [],
        finalInterest: 'NA'
    };
    
    // Update display
    document.getElementById('displayUserName').textContent = userName;
    document.getElementById('displayPhone').textContent = phoneNumber;
    document.getElementById('displayInterest').textContent = interest;
    
    // Show call status
    document.getElementById('callStatus').style.display = 'block';
    document.getElementById('conversationCard').style.display = 'block';
    document.getElementById('callStatusText').textContent = 'Initiating...';
    document.getElementById('callStatusText').className = 'status-badge initiating';
    
    // Initiate call
    await initiateCall(userName, phoneNumber, interest);
});

// Initiate call
async function initiateCall(userName, phoneNumber, interest) {
    try {
        document.getElementById('loadingOverlay').style.display = 'flex';
        
        console.log('Initiating call to:', '/api/initiate-call');
        console.log('Payload:', { userName, phoneNumber, interest });
        
        const response = await fetch('http://127.0.0.1:3000/api/initiate-call', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ userName, phoneNumber, interest })
        });
        
        console.log('Response status:', response.status);
        console.log('Response headers:', [...response.headers.entries()]);
        console.log('Response ok:', response.ok);
        
        // Always get text first to debug
        const responseText = await response.text();
        console.log('Raw response text:', responseText);
        
        if (!responseText) {
            throw new Error('Server returned an empty response. Check if server is running on port 3000.');
        }
        
        let data;
        try {
            data = JSON.parse(responseText);
            console.log('✅ Parsed JSON data:', data);
        } catch (jsonError) {
            console.error('❌ JSON parse error:', jsonError);
            throw new Error(`Invalid JSON from server: ${responseText.substring(0, 100)}`);
        }
        
        document.getElementById('loadingOverlay').style.display = 'none';
        
        if (data.success) {
            document.getElementById('callStatusText').textContent = 'Active';
            document.getElementById('callStatusText').className = 'status-badge active';
            
            // Start polling for conversation updates
            pollConversation();
        } else {
            alert('Failed to initiate call: ' + data.message);
        }
    } catch (error) {
        document.getElementById('loadingOverlay').style.display = 'none';
        console.error('Error details:', error);
        alert('Error initiating call: ' + error.message);
    }
}

// Poll for conversation updates
let pollInterval;
function pollConversation() {
    pollInterval = setInterval(async () => {
        try {
            const response = await fetch('/api/conversation-status');
            const data = await response.json();
            
            if (data.conversation && data.conversation.length > 0) {
                updateConversationDisplay(data.conversation);
                currentCallData.conversation = data.conversation;
            }
            
            if (data.callEnded) {
                clearInterval(pollInterval);
                showFinalResults(data);
            }
        } catch (error) {
            console.error('Error polling conversation:', error);
        }
    }, 2000); // Poll every 2 seconds
}

// Update conversation display
function updateConversationDisplay(conversation) {
    const conversationBox = document.getElementById('conversationBox');
    conversationBox.innerHTML = '';
    
    conversation.forEach(msg => {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${msg.role}`;
        
        messageDiv.innerHTML = `
            <div class="message-header">${msg.role === 'user' ? '👤 User' : '🤖 AI Agent'}</div>
            <div class="message-text">${msg.text}</div>
        `;
        
        conversationBox.appendChild(messageDiv);
    });
    
    // Scroll to bottom
    conversationBox.scrollTop = conversationBox.scrollHeight;
}

// Show final results
function showFinalResults(data) {
    document.getElementById('callStatusText').textContent = 'Completed';
    document.getElementById('callStatusText').className = 'status-badge completed';
    
    // Show result card
    document.getElementById('resultCard').style.display = 'block';
    
    // Update final interest
    const finalInterest = data.final_intent || 'NA';
    const finalInterestEl = document.getElementById('finalInterest');
    finalInterestEl.textContent = finalInterest;
    
    if (finalInterest === 'interested') {
        finalInterestEl.className = 'interest-badge interested';
    } else if (finalInterest === 'not interested') {
        finalInterestEl.className = 'interest-badge not-interested';
    } else {
        finalInterestEl.className = 'interest-badge maybe-interested';
    }
    
    // Update other fields
    document.getElementById('interestScore').textContent = data.interest_score || 'N/A';
    document.getElementById('leadStatus').textContent = data.status || 'N/A';
    document.getElementById('firebaseStatus').textContent = data.firebaseSaved ? '✅ Saved' : '❌ Failed';
}

// New call button
document.getElementById('newCallBtn').addEventListener('click', () => {
    // Reset form
    document.getElementById('userForm').reset();
    
    // Hide cards
    document.getElementById('callStatus').style.display = 'none';
    document.getElementById('conversationCard').style.display = 'none';
    document.getElementById('resultCard').style.display = 'none';
    
    // Clear conversation
    document.getElementById('conversationBox').innerHTML = '';
    
    // Reset data
    currentCallData = {
        userName: '',
        phoneNumber: '',
        interest: '',
        conversation: [],
        finalInterest: 'NA'
    };
});

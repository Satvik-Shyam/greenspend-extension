// background.js - Minimal, No API Calls
console.log('🌱 GreenSpend background loaded');

// Simple tab monitoring
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url && tab.url.includes('amazon.in')) {
        console.log('Amazon page detected:', tab.url);
        
        // Show green badge
        chrome.action.setBadgeText({
            tabId: tabId,
            text: '🌱'
        });
        
        chrome.action.setBadgeBackgroundColor({
            tabId: tabId,
            color: '#4CAF50'
        });
    }
});

// Handle popup messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('Message received:', request);
    
    // Return simple stats (no API calls)
    if (request.action === 'getStats') {
        sendResponse({
            carbonSaved: 2.4,
            ecoScore: 8.7,
            moneySaved: 450,
            productsScanned: 15
        });
    }
    
    return true;
});

console.log('🌱 Background ready - no API dependencies');
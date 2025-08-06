// popup.js - Main popup functionality
document.addEventListener('DOMContentLoaded', function() {
    console.log('GreenSpend popup loaded');
    
    // Initialize popup
    initializePopup();
    
    // Event listeners
    document.getElementById('scanBtn').addEventListener('click', openScanner);
    document.getElementById('dashboardBtn').addEventListener('click', openDashboard);
    
    // Update stats periodically
    setInterval(updateStats, 5000);
});

async function initializePopup() {
    try {
        showLoading(true);
        
        // Get current tab info
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        // Check if we're on a supported shopping site
        const supportedSites = ['amazon.in', 'flipkart.com', 'myntra.com', 'ajio.com'];
        const isShoppingSite = supportedSites.some(site => tab.url.includes(site));
        
        if (isShoppingSite) {
            // Get product info from content script
            try {
                const response = await chrome.tabs.sendMessage(tab.id, { action: 'getProductInfo' });
                if (response && response.product) {
                    updateProductAnalysis(response.product);
                }
            } catch (error) {
                console.log('Content script not ready:', error);
            }
        }
        
        // Load user stats
        await loadUserStats();
        
        showLoading(false);
    } catch (error) {
        console.error('Error initializing popup:', error);
        showLoading(false);
    }
}

async function loadUserStats() {
    try {
        // Get stats from storage
        const result = await chrome.storage.local.get(['userStats']);
        const stats = result.userStats || getDefaultStats();
        
        // Update UI
        document.getElementById('carbonSaved').textContent = `${stats.carbonSaved}kg`;
        document.getElementById('ecoScore').textContent = `${stats.ecoScore}/10`;
        document.getElementById('moneySaved').textContent = `₹${stats.moneySaved}`;
        
        // Update progress bars
        updateProgressBar(stats.ecoScore / 10 * 100);
        
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

function getDefaultStats() {
    return {
        carbonSaved: 2.4,
        ecoScore: 8.7,
        moneySaved: 450,
        productsScanned: 15,
        alternativesFound: 12
    };
}

function updateProductAnalysis(product) {
    // Create product analysis card
    const productCard = document.createElement('div');
    productCard.className = 'stat-card';
    productCard.innerHTML = `
        <div class="stat-header">
            <div class="stat-icon">🔍</div>
            <div class="stat-title">Current Product</div>
        </div>
        <div style="font-size: 12px; margin-bottom: 10px;">${product.name}</div>
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
                <div class="stat-value" style="font-size: 18px;">${product.sustainabilityScore}/10</div>
                <div class="stat-label">Sustainability</div>
            </div>
            <button class="btn btn-primary" style="padding: 8px 12px; font-size: 11px;" onclick="findAlternatives()">
                🔄 Find Alternatives
            </button>
        </div>
    `;
    
    // Insert after header
    const content = document.querySelector('.content');
    content.insertBefore(productCard, content.firstChild);
}

function updateProgressBar(percentage) {
    const progressBars = document.querySelectorAll('.progress-fill');
    progressBars.forEach(bar => {
        bar.style.width = `${Math.min(percentage, 100)}%`;
    });
}

function showLoading(show) {
    const loading = document.getElementById('loading');
    const mainContent = document.getElementById('mainContent');
    
    if (show) {
        loading.style.display = 'block';
        mainContent.style.display = 'none';
    } else {
        loading.style.display = 'none';
        mainContent.style.display = 'block';
    }
}

async function openScanner() {
    try {
        // Check if mobile app is available
        const mobileAppUrl = 'greenspend://scan';
        
        // Try to open mobile app, fallback to web scanner
        window.open('https://greenspend-scanner.vercel.app', '_blank');
        
        // Track action
        trackAction('scanner_opened');
        
    } catch (error) {
        console.error('Error opening scanner:', error);
    }
}

async function openDashboard() {
    try {
        // Open dashboard in new tab
        window.open('https://greenspend-dashboard.vercel.app', '_blank');
        
        // Track action
        trackAction('dashboard_opened');
        
    } catch (error) {
        console.error('Error opening dashboard:', error);
    }
}

async function findAlternatives() {
    try {
        showLoading(true);
        
        // Get current tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        // Send message to content script to find alternatives
        const response = await chrome.tabs.sendMessage(tab.id, { 
            action: 'findAlternatives' 
        });
        
        if (response && response.alternatives) {
            showAlternatives(response.alternatives);
        }
        
        showLoading(false);
        
    } catch (error) {
        console.error('Error finding alternatives:', error);
        showLoading(false);
    }
}

function showAlternatives(alternatives) {
    // Create alternatives popup
    const alternativesHtml = alternatives.map(alt => `
        <div style="
            background: rgba(255,255,255,0.1); 
            padding: 10px; 
            border-radius: 8px; 
            margin: 5px 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
        ">
            <div>
                <div style="font-size: 12px; font-weight: 600;">${alt.name}</div>
                <div style="font-size: 10px; opacity: 0.8;">₹${alt.price} • ${alt.rating}⭐</div>
            </div>
            <div style="text-align: right;">
                <div style="font-size: 14px; color: #4CAF50; font-weight: 600;">${alt.ecoScore}/10</div>
                <div style="font-size: 10px;">Eco Score</div>
            </div>
        </div>
    `).join('');
    
    // Show alternatives in popup
    const content = document.querySelector('.content');
    const alternativesCard = document.createElement('div');
    alternativesCard.className = 'stat-card';
    alternativesCard.innerHTML = `
        <div class="stat-header">
            <div class="stat-icon">🌿</div>
            <div class="stat-title">Sustainable Alternatives</div>
        </div>
        ${alternativesHtml}
    `;
    
    content.appendChild(alternativesCard);
}

async function updateStats() {
    try {
        // Simulate real-time stats update
        const currentStats = await chrome.storage.local.get(['userStats']);
        const stats = currentStats.userStats || getDefaultStats();
        
        // Small random updates to make it feel live
        stats.carbonSaved += Math.random() * 0.1;
        stats.ecoScore = Math.min(10, stats.ecoScore + (Math.random() - 0.5) * 0.1);
        
        // Save updated stats
        await chrome.storage.local.set({ userStats: stats });
        
        // Update UI
        document.getElementById('carbonSaved').textContent = `${stats.carbonSaved.toFixed(1)}kg`;
        document.getElementById('ecoScore').textContent = `${stats.ecoScore.toFixed(1)}/10`;
        
    } catch (error) {
        console.error('Error updating stats:', error);
    }
}

async function trackAction(action) {
    try {
        // Send analytics to backend
        const response = await fetch('https://api.greenspend.app/analytics', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action,
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent
            })
        });
        
        console.log('Action tracked:', action);
    } catch (error) {
        console.error('Error tracking action:', error);
    }
}

// Global functions for HTML onclick handlers
window.findAlternatives = findAlternatives;
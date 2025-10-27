// Smart Discovery Add-on - Insert after autoScanVendors function

const [discoveryModal, setDiscoveryModal] = useState({ show: false, type: '' });

const discoverBrowserData = async () => {
    const results = {
        cookies: document.cookie.split(';').length,
        localStorage: Object.keys(localStorage).length,
        sessionStorage: Object.keys(sessionStorage).length,
        userAgent: navigator.userAgent,
        language: navigator.language,
        platform: navigator.platform
    };
    
    const prompt = `Based on browser data: ${JSON.stringify(results)}, generate 2-3 data assets for web tracking. Return ONLY valid JSON array.`;
    const response = await callCerebrasAPI(prompt);
    
    try {
        const cleanResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const assets = JSON.parse(cleanResponse);
        const newAssets = assets.map((a, i) => ({ ...a, id: Date.now() + i }));
        setDataAssets([...dataAssets, ...newAssets]);
        addNotification('success', `Browser discovery added ${newAssets.length} assets`);
    } catch (e) {
        addNotification('error', 'Failed to process browser discovery');
    }
};

const discoverNetworkData = async () => {
    const results = {
        connection: navigator.connection ? navigator.connection.effectiveType : 'unknown',
        hardwareConcurrency: navigator.hardwareConcurrency,
        deviceMemory: navigator.deviceMemory || 'unknown'
    };
    
    const prompt = `Based on network data: ${JSON.stringify(results)}, generate 2-3 data assets for device fingerprinting. Return ONLY valid JSON array.`;
    const response = await callCerebrasAPI(prompt);
    
    try {
        const cleanResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const assets = JSON.parse(cleanResponse);
        const newAssets = assets.map((a, i) => ({ ...a, id: Date.now() + i }));
        setDataAssets([...dataAssets, ...newAssets]);
        addNotification('success', `Network discovery added ${newAssets.length} assets`);
    } catch (e) {
        addNotification('error', 'Failed to process network discovery');
    }
};

const discoverStorageData = async () => {
    const results = { quota: null, usage: null };
    
    if (navigator.storage && navigator.storage.estimate) {
        const estimate = await navigator.storage.estimate();
        results.quota = estimate.quota;
        results.usage = estimate.usage;
    }
    
    const prompt = `Based on storage data: ${JSON.stringify(results)}, generate 2-3 data assets for client storage. Return ONLY valid JSON array.`;
    const response = await callCerebrasAPI(prompt);
    
    try {
        const cleanResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const assets = JSON.parse(cleanResponse);
        const newAssets = assets.map((a, i) => ({ ...a, id: Date.now() + i }));
        setDataAssets([...dataAssets, ...newAssets]);
        addNotification('success', `Storage discovery added ${newAssets.length} assets`);
    } catch (e) {
        addNotification('error', 'Failed to process storage discovery');
    }
};

const runFullDiscovery = async () => {
    setDiscoveryModal({ show: false, type: '' });
    setScanningData(true);
    addNotification('info', 'Running full discovery scan...');
    
    await discoverBrowserData();
    await discoverNetworkData();
    await discoverStorageData();
    
    setScanningData(false);
    addNotification('success', 'Full discovery scan complete!');
};

// Add Smart Discovery button in DataMapping component - replace Auto-Scan button line with:
// <button onClick={() => setDiscoveryModal({ show: true, type: 'full' })} disabled={scanningData} className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center disabled:opacity-50">
//   {Icon('Radar', { className: "mr-2", size: 20 })} Smart Discovery
// </button>

// Add modal before previewModal in return statement

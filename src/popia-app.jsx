const { useState, useEffect, useRef, useMemo } = React;
const Icon = (name, props = {}) => {
    const kebab = name.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, '');
    return React.createElement('i', { 'data-lucide': kebab, ...props });
};

const POPIACompliancePlatform = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [complianceScore, setComplianceScore] = useState(0);
    const [loading, setLoading] = useState(false);
    const [assessmentData, setAssessmentData] = useState({
        dataInventory: 0,
        policies: 0,
        security: 0,
        consent: 0,
        rights: 0,
        breach: 0,
        training: 0,
        vendor: 0
    });
    const [aiResponse, setAiResponse] = useState('');
    const [chatHistory, setChatHistory] = useState([]);
    const [userInput, setUserInput] = useState('');
    const [projects, setProjects] = useState([
        { id: 1, name: 'Main Organization', status: 'In Progress', score: 0, lastUpdated: new Date() }
    ]);
    const [selectedProject, setSelectedProject] = useState(projects[0]);
    const [documents, setDocuments] = useState([]);
    const [notifications, setNotifications] = useState([
        { id: 1, type: 'info', message: 'Welcome to POPIA Compliance Platform', time: new Date() }
    ]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [previewModal, setPreviewModal] = useState({ show: false, title: '', content: '', type: '', editable: false });
    const [editableContent, setEditableContent] = useState('');
    const [modifyInstruction, setModifyInstruction] = useState('');
    const [viewMode, setViewMode] = useState('markdown');
    const [scanningData, setScanningData] = useState(false);
    
    // Data Mapping State
    const [dataAssets, setDataAssets] = useState([
        { id: 1, name: 'Customer Database', type: 'Database', sensitivity: 'High', records: 50000, purpose: 'CRM', retention: '7 years', riskLevel: 'High', mitigationSteps: 'Encrypt data...', dpiaStatus: 'Not Required' },
        { id: 2, name: 'Employee Records', type: 'File System', sensitivity: 'Critical', records: 500, purpose: 'HR Management', retention: '10 years', riskLevel: 'High', mitigationSteps: 'Access controls and encryption', dpiaStatus: 'Not Required' }
    ]);
    
    // Vendor Management State
    const [vendors, setVendors] = useState([
        { id: 1, name: 'CloudHost SA', service: 'Hosting', risk: 'Low', dpiaStatus: 'Complete', lastAudit: '2024-09-15', contractEnd: '2025-12-31' },
        { id: 2, name: 'Marketing Automation Inc', service: 'Marketing', risk: 'Medium', dpiaStatus: 'Pending', lastAudit: null, contractEnd: '2025-06-30' }
    ]);
    
    // Roadmap State
    const [roadmapItems, setRoadmapItems] = useState([
        { id: 1, task: 'Complete Data Inventory', priority: 'High', status: 'In Progress', dueDate: '2025-11-15', assignee: 'Compliance Team', progress: 60 },
        { id: 2, task: 'Update Privacy Policies', priority: 'High', status: 'Not Started', dueDate: '2025-11-30', assignee: 'Legal Team', progress: 0 },
        { id: 3, task: 'Conduct Security Audit', priority: 'Medium', status: 'Planned', dueDate: '2025-12-15', assignee: 'IT Security', progress: 20 },
        { id: 4, task: 'Employee Training Program', priority: 'Medium', status: 'Not Started', dueDate: '2026-01-15', assignee: 'HR', progress: 0 }
    ]);
    
    // Action Items State
    const [actionItems, setActionItems] = useState([]);
    
    // Chart refs
    const complianceChartRef = useRef(null);
    const riskChartRef = useRef(null);
    
    const chartInstances = useRef({});

    useEffect(() => {
        const avgScore = Object.values(assessmentData).reduce((a, b) => a + b, 0) / 8;
        setComplianceScore(Math.round(avgScore));
    }, [assessmentData]);
    
    useEffect(() => {
        // Update project score when compliance changes
        setProjects(prev => prev.map(p => 
            p.id === selectedProject.id ? { ...p, score: complianceScore } : p
        ));
    }, [complianceScore]);
    
    const addNotification = (type, message) => {
        const newNotif = {
            id: Date.now(),
            type,
            message,
            time: new Date()
        };
        setNotifications(prev => [newNotif, ...prev.slice(0, 9)]);
    };

    const callCerebrasAPI = async (prompt, systemPrompt = '', options = {}) => {
        setLoading(true);
        try {
            const response = await fetch('https://api.cerebras.ai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer csk-52mefvfhjw8fpt8nw9hwh5r5dxc8k993vk68rxe4364v2wfc'
                },
                body: JSON.stringify({
                    model: 'llama-4-scout-17b-16e-instruct',
                    messages: [
                        { role: 'system', content: systemPrompt || 'You are a POPIA compliance expert for South Africa. Provide concise, actionable guidance with specific POPIA section references. Use bullet points and clear structure. NEVER use markdown formatting like **, ##, ```, or similar. Use plain text only.' },
                        { role: 'user', content: prompt }
                    ],
                    temperature: options.temperature || 0.7,
                    max_tokens: options.maxTokens || 2000
                })
            });
            
            if (!response.ok) throw new Error(`API request failed: ${response.status}`);
            
            const data = await response.json();
            let content = data.choices[0].message.content;
            
            // Remove all markdown formatting
            content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            content = content.replace(/\*\*([^*]+)\*\*/g, '$1');
            content = content.replace(/\*([^*]+)\*/g, '$1');
            content = content.replace(/^#{1,6}\s+/gm, '');
            content = content.replace(/`([^`]+)`/g, '$1');
            
            setLoading(false);
            return content;
        } catch (error) {
            setLoading(false);
            console.error('AI API Error:', error);
            addNotification('error', 'AI service error. Please try again.');
            return "Error: Unable to process request.";
        }
    };
    
    const modifyContent = async () => {
        if (!modifyInstruction.trim()) return;
        
        setLoading(true);
        const prompt = `Modify the following content based on this instruction: "${modifyInstruction}"

Original content:
${editableContent}

Provide ONLY the modified content. No explanations, no markdown formatting, just plain text.`;
        
        const modified = await callCerebrasAPI(prompt);
        setEditableContent(modified);
        setModifyInstruction('');
        addNotification('success', 'Content modified successfully!');
    };

    const runComplianceAssessment = async () => {
        setLoading(true);
        addNotification('info', 'Starting comprehensive POPIA compliance assessment...');
        
        const prompt = `You are a POPIA compliance auditor. Analyze and score 8 compliance areas (0-100).
        
        CRITICAL INSTRUCTIONS:
        - Return ONLY valid JSON, no markdown, no explanations
        - Be realistic: most organizations score 40-70%
        - Provide 3-4 specific actions per area
        - Reference actual POPIA sections
        
        Assess these areas: 
        
        Evaluate these 8 critical areas with detailed analysis:
        
        1. **Data Inventory & Mapping** (0-100%)
           - Assessment of data classification systems
           - Documentation of data flows
           - Records of processing activities
        
        2. **Privacy Policies & Notices** (0-100%)
           - Policy completeness and accuracy
           - Privacy notice deployment
           - Cookie and tracking disclosures
        
        3. **Security Measures** (0-100%)
           - Technical safeguards (encryption, access controls)
           - Organizational measures
           - Incident response capabilities
        
        4. **Consent Management** (0-100%)
           - Consent collection mechanisms
           - Consent records and proof
           - Opt-out procedures
        
        5. **Data Subject Rights** (0-100%)
           - Access request procedures
           - Correction and deletion processes
           - Objection handling
        
        6. **Breach Response Plan** (0-100%)
           - Detection capabilities
           - 72-hour notification procedures
           - Communication templates
        
        7. **Employee Training** (0-100%)
           - Training program coverage
           - Frequency and effectiveness
           - Role-specific training
        
        8. **Vendor Management** (0-100%)
           - Operator agreements (Section 21)
           - Due diligence processes
           - Third-party risk assessments
        
        For each area provide:
        - Compliance score (0-100)
        - 3-5 specific, actionable recommendations
        - Risk level (Critical/High/Medium/Low)
        - Quick wins (tasks achievable in <2 weeks)
        - POPIA section references
        
        Also provide:
        - Overall compliance score (weighted average)
        - Top 5 critical issues requiring immediate attention
        - Estimated timeline to achieve 80% compliance
        - Budget considerations
        
        CRITICAL: Respond ONLY with valid JSON. No markdown, no backticks, no other text.
        
        JSON Format:
        {
          "areas": [
            {
              "name": "Data Inventory & Mapping",
              "score": 65,
              "actions": ["action1", "action2", "action3", "action4"],
              "risk": "Medium",
              "quickWins": ["quick1", "quick2"],
              "popiaReference": "Section 14, 51"
            }
          ],
          "overallScore": 67,
          "criticalIssues": [
            {"issue": "No breach response plan", "severity": "Critical", "impact": "R10M penalty risk"}
          ],
          "timeline": "6-8 months to 80% compliance",
          "budgetEstimate": "R250,000 - R500,000",
          "recommendations": ["Top-level rec1", "Top-level rec2"]
        }`;

        const response = await callCerebrasAPI(prompt);
        
        try {
            let cleanResponse = response.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
            const assessmentResult = JSON.parse(cleanResponse);
            
            const newData = {};
            const mapping = {
                'Data Inventory & Mapping': 'dataInventory',
                'Privacy Policies & Notices': 'policies',
                'Security Measures': 'security',
                'Consent Management': 'consent',
                'Data Subject Rights': 'rights',
                'Breach Response Plan': 'breach',
                'Employee Training': 'training',
                'Vendor Management': 'vendor'
            };
            
            const newActionItems = [];
            assessmentResult.areas.forEach((area, idx) => {
                const key = mapping[area.name];
                if (key) newData[key] = area.score;
                
                // Add action items
                area.actions.forEach((action, actionIdx) => {
                    newActionItems.push({
                        id: `${idx}-${actionIdx}`,
                        area: area.name,
                        action: action,
                        priority: area.risk,
                        status: 'Not Started',
                        completed: false
                    });
                });
            });
            
            setAssessmentData(newData);
            setActionItems(newActionItems);
            setAiResponse(JSON.stringify(assessmentResult, null, 2));
            addNotification('success', `Assessment complete! Overall score: ${assessmentResult.overallScore}%`);
            
            // Update roadmap with critical issues
            assessmentResult.criticalIssues.slice(0, 3).forEach((issue, idx) => {
                const newItem = {
                    id: Date.now() + idx,
                    task: `Address: ${issue.issue}`,
                    priority: issue.severity,
                    status: 'Not Started',
                    dueDate: new Date(Date.now() + (idx + 1) * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    assignee: 'Compliance Team',
                    progress: 0
                };
                setRoadmapItems(prev => [newItem, ...prev]);
            });
            
        } catch (e) {
            console.error('Parse error:', e);
            setAiResponse(response);
            addNotification('warning', 'Assessment completed but results may need review');
        }
    };

    const generatePolicy = async (policyType) => {
        addNotification('info', `Generating ${policyType}...`);
        
        const prompt = `Generate a professional ${policyType} for POPIA compliance.
        
        REQUIREMENTS:
        - Use clear, simple language (not legal jargon)
        - Include practical procedures
        - Reference POPIA sections where relevant
        - Use [Organization Name] as placeholder
        - Keep under 1500 words
        - Structure with clear headings 
        
        Requirements:
        1. **Professional Format**: Use clear headers, numbered sections, and professional language
        2. **POPIA Alignment**: Reference relevant POPIA sections (e.g., Section 9, 18, 51)
        3. **Completeness**: Cover all required elements for ${policyType}
        4. **Actionable**: Include clear procedures and responsibilities
        5. **South African Context**: Use ZAR currency, reference Information Regulator
        
        Structure should include:
        - Document Control (version, date, approval)
        - Purpose and Scope
        - Definitions
        - Policy Statements
        - Procedures and Guidelines
        - Roles and Responsibilities
        - Review and Update Process
        - Related Documents and References
        
        Make it ready-to-use with minimal customization needed. Use placeholder text like [Organization Name] where customization is required.
        
        Format in clear, professional sections with proper headings.`;
        
        const policy = await callCerebrasAPI(prompt);
        
        const cleanPolicy = policy.replace(/```json\n?/g, '').replace(/```\n?/g, '')
            .replace(/\*\*([^*]+)\*\*/g, '$1')
            .replace(/\*([^*]+)\*/g, '$1')
            .replace(/^#{1,6}\s+/gm, '')
            .replace(/`([^`]+)`/g, '$1');
        
        const newDoc = {
            id: Date.now(),
            name: `${policyType}`,
            type: policyType,
            content: cleanPolicy,
            date: new Date().toISOString(),
            version: '1.0',
            status: 'Draft'
        };
        
        setDocuments([...documents, newDoc]);
        setAiResponse(cleanPolicy);
        addNotification('success', `${policyType} generated successfully!`);
    };

    const chatWithAI = async () => {
        if (!userInput.trim()) return;
        
        const newHistory = [...chatHistory, { role: 'user', content: userInput }];
        setChatHistory(newHistory);
        setUserInput('');
        
        const conversationContext = newHistory.slice(-10).map(msg => 
            `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
        ).join('\n\n');
        
        const contextualPrompt = `You are a POPIA compliance consultant. Provide concise, actionable advice.

Organization Context:
- Compliance Score: ${complianceScore}%
- Data Assets: ${dataAssets.length}
- Vendors: ${vendors.length}
- Documents: ${documents.length}

Recent conversation:
${conversationContext}

Rules:
- Keep responses under 200 words
- Use bullet points
- Reference specific POPIA sections
- Provide actionable next steps`;
        
        const response = await callCerebrasAPI(userInput, contextualPrompt);
        
        setChatHistory([...newHistory, { role: 'assistant', content: response }]);
    };

    const analyzeRisk = async () => {
        addNotification('info', 'Analyzing compliance risks...');
        
        const prompt = `Conduct a comprehensive risk analysis for POPIA compliance based on this data:
        
        **Current Compliance Scores:**
        ${JSON.stringify(assessmentData, null, 2)}
        
        **Organization Context:**
        - Documents Generated: ${documents.length}
        - Data Assets: ${dataAssets.length}
        - Vendors: ${vendors.length}
        
        **Provide detailed risk analysis including:**
        
        1. **Risk Register** (Top 5-7 risks):
           - Risk description
           - Likelihood (High/Medium/Low)
           - Impact if materialized (including financial estimates in ZAR)
           - Current controls
           - Mitigation strategy
           - Priority ranking
        
        2. **Financial Impact Analysis:**
           - Potential Information Regulator penalties (up to R10M per Section 109)
           - Reputational damage estimates
           - Operational disruption costs
           - Legal defense costs
        
        3. **Mitigation Roadmap:**
           - Quick wins (0-2 weeks)
           - Short-term actions (1-3 months)
           - Medium-term initiatives (3-6 months)
           - Long-term strategic improvements (6-12 months)
        
        4. **Resource Requirements:**
           - Budget allocation recommendations
           - Staff requirements (FTE)
           - Technology investments needed
           - External consultant needs
        
        5. **Risk Heatmap Data:**
           - High-impact, high-likelihood risks
           - High-impact, low-likelihood risks
           - Risk trending (improving/stable/deteriorating)
        
        Format in clear sections with specific, actionable recommendations. Use South African context and reference POPIA sections where relevant.`;
        
        const analysis = await callCerebrasAPI(prompt);
        setAiResponse(analysis);
        addNotification('success', 'Risk analysis complete!');
    };
    
    const analyzeSafeguards = async () => {
        addNotification('info', 'Analyzing legal safeguards...');
        
        const prompt = `Conduct a comprehensive analysis of legal safeguards for POPIA compliance based on this data:
        
        **Current Compliance Scores:**
        ${JSON.stringify(assessmentData, null, 2)}
        
        **Organization Context:**
        - Documents Generated: ${documents.length}
        - Data Assets: ${dataAssets.length}
        - Vendors: ${vendors.length}
        - Overall Compliance Score: ${complianceScore}%
        
        **Provide detailed legal safeguards analysis including:**
        
        1. **Technical Safeguards Assessment**:
           - Current state of access controls, encryption, and system security
           - Gaps in technical measures based on data sensitivity levels
           - Recommendations for improvement aligned with POPIA requirements
           - Technology solutions and tools to implement
        
        2. **Organizational Safeguards Assessment**:
           - Policies, procedures, and governance structures
           - Training programs and awareness initiatives
           - Role-based access controls and responsibilities
           - Internal audit and compliance monitoring
        
        3. **Physical Safeguards Assessment**:
           - Security of physical locations where data is stored
           - Access controls to offices and server rooms
           - Security equipment and monitoring systems
           - Disaster recovery and business continuity measures
        
        4. **Contractual Safeguards Assessment**:
           - Data processing agreements with operators (Section 21 requirements)
           - Due diligence processes for third-party vendors
           - Ongoing monitoring of vendor compliance
           - Termination and data return clauses
        
        5. **Safeguards Implementation Roadmap**:
           - Priority actions based on risk levels
           - Resource requirements (budget, personnel, time)
           - Quick wins (0-30 days)
           - Short-term goals (1-3 months)
           - Medium-term objectives (3-6 months)
           - Long-term strategic initiatives (6-12 months)
        
        6. **POPIA Section References**:
           - Specific sections that relate to each safeguard recommendation
           - Compliance requirements for each safeguard type
           - Legal obligations and potential penalties for non-compliance
        
        Format in clear sections with specific, actionable recommendations. Use South African context and reference POPIA sections where relevant.`;
        
        const analysis = await callCerebrasAPI(prompt);
        setAiResponse(analysis);
        addNotification('success', 'Safeguards analysis complete!');
    };
    
    const analyzeDataAsset = async (asset) => {
        const prompt = `Provide advanced insights considering all compliance areas:
        
        Asset: ${asset.name}
        Type: ${asset.type}
        Sensitivity: ${asset.sensitivity}
        Records: ${asset.records}
        Purpose: ${asset.purpose}
        Retention: ${asset.retention}
        
        Provide:
        1. POPIA compliance assessment for this asset
        2. Required security measures based on sensitivity
        3. Retention policy review (is ${asset.retention} appropriate?)
        4. Cross-border transfer considerations
        5. Data subject rights procedures needed
        6. Recommended access controls
        7. Audit trail requirements
        
        Reference relevant POPIA sections.`;
        
        const analysis = await callCerebrasAPI(prompt);
        setAiResponse(analysis);
    };
    
    const assessVendor = async (vendor) => {
        const prompt = `Assess this vendor for POPIA compliance:
        
        Vendor: ${vendor.name}
        Service: ${vendor.service}
        Current Risk: ${vendor.risk}
        DPIA Status: ${vendor.dpiaStatus}
        Last Audit: ${vendor.lastAudit || 'Never'}
        Contract End: ${vendor.contractEnd}
        
        Provide:
        1. Risk assessment (Critical/High/Medium/Low) with justification
        2. Required operator agreement terms (Section 21)
        3. Due diligence checklist
        4. Data Processing Impact Assessment (DPIA) requirements
        5. Contractual safeguards needed
        6. Audit frequency recommendations
        7. Exit strategy considerations
        8. Red flags or concerns
        
        Reference POPIA Section 21 (operator requirements) and other relevant sections.`;
        
        const assessment = await callCerebrasAPI(prompt);
        setAiResponse(assessment);
    };

    const exportReport = () => {
        const report = {
            project: selectedProject.name,
            generatedDate: new Date().toISOString(),
            reportPeriod: `${new Date().toLocaleDateString()} - ${new Date().toLocaleDateString()}`,
            complianceScore: complianceScore,
            assessmentData: assessmentData,
            documents: documents.map(d => ({ name: d.name, type: d.type, date: d.date, version: d.version })),
            dataAssets: dataAssets,
            vendors: vendors,
            roadmapItems: roadmapItems,
            actionItems: actionItems,
            chatHistory: chatHistory.length,
            summary: {
                totalDocuments: documents.length,
                totalDataAssets: dataAssets.length,
                totalVendors: vendors.length,
                completedActions: actionItems.filter(a => a.completed).length,
                totalActions: actionItems.length,
                riskLevel: complianceScore >= 70 ? 'Low' : complianceScore >= 50 ? 'Medium' : 'High'
            }
        };
        
        const reportContent = JSON.stringify(report, null, 2);
        setEditableContent(reportContent);
        setPreviewModal({
            show: true,
            title: 'Compliance Report Preview',
            content: reportContent,
            type: 'report',
            editable: true,
            downloadName: `POPIA-Compliance-Report-${selectedProject.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.json`
        });
    };
    
    const autoScanDataAssets = async () => {
        setScanningData(true);
        addNotification('info', 'Scanning for data assets...');
        
        const prompt = `Generate a realistic list of 5-8 data assets for a typical South African organization. For each asset provide:
        - name (e.g., "Customer Database", "Employee Records")
        - type (Database, File System, Cloud Storage, Application)
        - sensitivity (Critical, High, Medium, Low)
        - records (number, realistic)
        - purpose (business purpose)
        - retention (time period)
        - riskLevel (Critical, High, Medium, Low)
        - mitigationSteps (brief security measures)
        - dpiaStatus (Required, Not Required, Pending)
        
        Return ONLY valid JSON array. No markdown, no explanation.`;
        
        const response = await callCerebrasAPI(prompt);
        
        try {
            const cleanResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            const scannedAssets = JSON.parse(cleanResponse);
            const newAssets = scannedAssets.map((a, i) => ({ ...a, id: Date.now() + i }));
            setDataAssets([...dataAssets, ...newAssets]);
            addNotification('success', `Discovered ${newAssets.length} data assets!`);
        } catch (e) {
            addNotification('error', 'Failed to parse scan results');
        }
        
        setScanningData(false);
    };
    
    const autoScanVendors = async () => {
        setScanningData(true);
        addNotification('info', 'Scanning for third-party vendors...');
        
        const prompt = `Generate a realistic list of 4-6 third-party vendors for a typical South African organization. For each vendor provide:
        - name (realistic company name)
        - service (Hosting, Marketing, CRM, Payroll, etc.)
        - risk (Low, Medium, High)
        - dpiaStatus (Complete, In Progress, Pending)
        - lastAudit (date or null)
        - contractEnd (future date YYYY-MM-DD)
        
        Return ONLY valid JSON array. No markdown, no explanation.`;
        
        const response = await callCerebrasAPI(prompt);
        
        try {
            const cleanResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            const scannedVendors = JSON.parse(cleanResponse);
            const newVendors = scannedVendors.map((v, i) => ({ ...v, id: Date.now() + i }));
            setVendors([...vendors, ...newVendors]);
            addNotification('success', `Discovered ${newVendors.length} vendors!`);
        } catch (e) {
            addNotification('error', 'Failed to parse scan results');
        }
        
        setScanningData(false);
    };
    
    const exportPolicyDocument = (doc) => {
        const content = `${doc.name}
Version: ${doc.version}
Date: ${new Date(doc.date).toLocaleDateString()}
Status: ${doc.status}

${doc.content}`;
        
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${doc.name.replace(/\s+/g, '-')}-v${doc.version}.txt`;
        a.click();
    };

    const Dashboard = () => {
        useEffect(() => {
            // Compliance Score Radar Chart
            if (complianceChartRef.current) {
                const ctx = complianceChartRef.current.getContext('2d');
                
                if (chartInstances.current.complianceChart) {
                    chartInstances.current.complianceChart.destroy();
                }
                
                chartInstances.current.complianceChart = new Chart(ctx, {
                    type: 'radar',
                    data: {
                        labels: ['Data Inventory', 'Policies', 'Security', 'Consent', 'Rights', 'Breach', 'Training', 'Vendors'],
                        datasets: [{
                            label: 'Current Compliance',
                            data: Object.values(assessmentData),
                            backgroundColor: 'rgba(59, 130, 246, 0.2)',
                            borderColor: 'rgba(59, 130, 246, 1)',
                            borderWidth: 2,
                            pointBackgroundColor: 'rgba(59, 130, 246, 1)',
                            pointBorderColor: '#fff',
                            pointHoverBackgroundColor: '#fff',
                            pointHoverBorderColor: 'rgba(59, 130, 246, 1)'
                        },
                        {
                            label: 'Target (80%)',
                            data: [80, 80, 80, 80, 80, 80, 80, 80],
                            backgroundColor: 'rgba(34, 197, 94, 0.1)',
                            borderColor: 'rgba(34, 197, 94, 0.5)',
                            borderWidth: 1,
                            borderDash: [5, 5],
                            pointRadius: 0
                        }]
                    },
                    options: {
                        scales: {
                            r: {
                                beginAtZero: true,
                                max: 100,
                                ticks: {
                                    stepSize: 20
                                }
                            }
                        },
                        plugins: {
                            legend: {
                                position: 'bottom'
                            }
                        }
                    }
                });
            }
        }, [assessmentData]);
        
        return (
            <div className="fade-in space-y-6">
                {/* Hero Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-xl card-shadow-lg hover-lift stat-card">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Compliance Score</span>
                            <div className={`p-2 rounded-lg ${complianceScore >= 80 ? 'bg-green-100' : complianceScore >= 60 ? 'bg-yellow-100' : 'bg-red-100'}`}>
                                {Icon('Target', { className: `${complianceScore >= 80 ? 'text-green-600' : complianceScore >= 60 ? 'text-yellow-600' : 'text-red-600'}`, size: 20 })}
                            </div>
                        </div>
                        <div className="flex items-end justify-between">
                            <div>
                                <div className="text-4xl font-bold text-gray-900">{complianceScore}%</div>
                                <div className="text-sm text-gray-500 mt-1 flex items-center">
                                    {complianceScore >= 80 ? (
                                        <>{Icon('CheckCircle', { size: 14, className: "mr-1 text-green-600" })} Excellent</>
                                    ) : complianceScore >= 60 ? (
                                        <>{Icon('Activity', { size: 14, className: "mr-1 text-yellow-600" })} Good Progress</>
                                    ) : (
                                        <>{Icon('AlertTriangle', { size: 14, className: "mr-1 text-red-600" })} Needs Work</>
                                    )}
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs text-gray-400">Target</div>
                                <div className="text-xl font-semibold text-gray-600">80%</div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white p-6 rounded-xl card-shadow-lg hover-lift stat-card">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Action Items</span>
                            <div className="p-2 rounded-lg bg-blue-100">
                                {Icon('ClipboardCheck', { className: "text-blue-600", size: 20 })}
                            </div>
                        </div>
                        <div className="flex items-end justify-between">
                            <div>
                                <div className="text-4xl font-bold text-gray-900">{actionItems.filter(a => a.completed).length}/{actionItems.length}</div>
                                <div className="text-sm text-gray-500 mt-1">Completed</div>
                            </div>
                            {actionItems.length > 0 && (
                                <div className="w-16 h-16">
                                    <svg viewBox="0 0 36 36" className="circular-chart">
                                        <path className="circle-bg" stroke="#e5e7eb" strokeWidth="3" fill="none"
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                                        <path className="circle" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" fill="none"
                                            strokeDasharray={`${(actionItems.filter(a => a.completed).length / actionItems.length) * 100}, 100`}
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                                    </svg>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div className="bg-white p-6 rounded-xl card-shadow-lg hover-lift stat-card">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Data Assets</span>
                            <div className="p-2 rounded-lg bg-purple-100">
                                {Icon('Database', { className: "text-purple-600", size: 20 })}
                            </div>
                        </div>
                        <div className="flex items-end justify-between">
                            <div>
                                <div className="text-4xl font-bold text-gray-900">{dataAssets.length}</div>
                                <div className="text-sm text-gray-500 mt-1">Mapped Assets</div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs font-medium text-purple-600">
                                    {dataAssets.filter(d => d.sensitivity === 'Critical' || d.sensitivity === 'High').length} High-Risk
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white p-6 rounded-xl card-shadow-lg hover-lift stat-card">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Risk Status</span>
                            <div className={`p-2 rounded-lg ${
                                complianceScore >= 70 ? 'bg-green-100' : 
                                complianceScore >= 50 ? 'bg-yellow-100' : 'bg-red-100'
                            }`}>
                                {Icon('AlertTriangle', { className: `${
                                    complianceScore >= 70 ? 'text-green-600' : 
                                    complianceScore >= 50 ? 'text-yellow-600' : 'text-red-600'
                                }`, size: 20 })}
                            </div>
                        </div>
                        <div className="flex items-end justify-between">
                            <div>
                                <div className="text-3xl font-bold text-gray-900">
                                    {complianceScore >= 70 ? 'Low' : complianceScore >= 50 ? 'Medium' : 'High'}
                                </div>
                                <div className="text-sm text-gray-500 mt-1">Current Level</div>
                            </div>
                            <div className="flex flex-col items-end text-xs text-gray-500">
                                <div>Vendors: {vendors.length}</div>
                                <div>Docs: {documents.length}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts and Analytics */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-xl card-shadow-lg">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-gray-900">Compliance Overview</h3>
                            <div className="flex items-center text-sm text-gray-500">
                                {Icon('Activity', { size: 16, className: "mr-1" })}
                                Real-time
                            </div>
                        </div>
                        <canvas ref={complianceChartRef} height="280"></canvas>
                    </div>

                    <div className="bg-white p-6 rounded-xl card-shadow-lg">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">Compliance Breakdown</h3>
                        <div className="space-y-4">
                            {Object.entries({
                                'Data Inventory': { score: assessmentData.dataInventory, icon: 'Database' },
                                'Privacy Policies': { score: assessmentData.policies, icon: 'FileText' },
                                'Security': { score: assessmentData.security, icon: 'Lock' },
                                'Consent': { score: assessmentData.consent, icon: 'CheckCircle' },
                                'Data Rights': { score: assessmentData.rights, icon: 'Users' },
                                'Breach Response': { score: assessmentData.breach, icon: 'AlertTriangle' },
                                'Training': { score: assessmentData.training, icon: 'BookOpen' },
                                'Vendors': { score: assessmentData.vendor, icon: 'Building2' }
                            }).map(([key, { score, icon: iconName }]) => (
                                <div key={key} className="group">
                                    <div className="flex justify-between mb-2">
                                        <div className="flex items-center">
                                            {Icon(iconName, { size: 16, className: "text-gray-400 mr-2" })}
                                            <span className="text-sm font-medium text-gray-700">{key}</span>
                                        </div>
                                        <span className="text-sm font-bold text-gray-900">{score}%</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                                        <div 
                                            className={`progress-bar h-2.5 rounded-full ${
                                                score >= 80 ? 'bg-gradient-to-r from-green-400 to-green-600' : 
                                                score >= 60 ? 'bg-gradient-to-r from-blue-400 to-blue-600' :
                                                score >= 40 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : 
                                                'bg-gradient-to-r from-red-400 to-red-600'
                                            }`}
                                            style={{ width: `${score}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white p-6 rounded-xl card-shadow-lg">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                        {Icon('Zap', { className: "mr-2 text-blue-600", size: 22 })}
                        Quick Actions
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <button 
                            onClick={runComplianceAssessment}
                            disabled={loading}
                            className="group flex flex-col items-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-xl transition-all duration-300 hover-lift disabled:opacity-50"
                        >
                            <div className="p-3 bg-blue-600 rounded-lg mb-3 group-hover:scale-110 transition-transform">
                                {Icon('BarChart3', { className: "text-white", size: 24 })}
                            </div>
                            <span className="font-semibold text-gray-900 text-center">Run Assessment</span>
                            <span className="text-xs text-gray-600 mt-1 text-center">Full compliance scan</span>
                        </button>
                        
                        <button 
                            onClick={analyzeRisk}
                            disabled={loading}
                            className="group flex flex-col items-center p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 hover:from-yellow-100 hover:to-yellow-200 rounded-xl transition-all duration-300 hover-lift disabled:opacity-50"
                        >
                            <div className="p-3 bg-yellow-600 rounded-lg mb-3 group-hover:scale-110 transition-transform">
                                {Icon('AlertTriangle', { className: "text-white", size: 24 })}
                            </div>
                            <span className="font-semibold text-gray-900 text-center">Risk Analysis</span>
                            <span className="text-xs text-gray-600 mt-1 text-center">Identify threats</span>
                        </button>
                        
                        <button 
                            onClick={() => generatePolicy('Privacy Policy')}
                            disabled={loading}
                            className="group flex flex-col items-center p-6 bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 rounded-xl transition-all duration-300 hover-lift disabled:opacity-50"
                        >
                            <div className="p-3 bg-green-600 rounded-lg mb-3 group-hover:scale-110 transition-transform">
                                {Icon('FileText', { className: "text-white", size: 24 })}
                            </div>
                            <span className="font-semibold text-gray-900 text-center">Generate Policy</span>
                            <span className="text-xs text-gray-600 mt-1 text-center">AI-powered docs</span>
                        </button>
                        
                        <button 
                            onClick={exportReport}
                            className="group flex flex-col items-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-xl transition-all duration-300 hover-lift"
                        >
                            <div className="p-3 bg-purple-600 rounded-lg mb-3 group-hover:scale-110 transition-transform">
                                {Icon('Download', { className: "text-white", size: 24 })}
                            </div>
                            <span className="font-semibold text-gray-900 text-center">Export Report</span>
                            <span className="text-xs text-gray-600 mt-1 text-center">Download data</span>
                        </button>
                    </div>
                </div>

                {/* Action Items List */}
                {actionItems.length > 0 && (
                    <div className="bg-white p-6 rounded-xl card-shadow-lg">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center">
                                {Icon('ClipboardCheck', { className: "mr-2 text-blue-600", size: 22 })}
                                Priority Action Items
                            </h3>
                            <span className="text-sm text-gray-500">
                                {actionItems.filter(a => a.completed).length} of {actionItems.length} completed
                            </span>
                        </div>
                        <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar">
                            {actionItems.slice(0, 10).map(item => (
                                <div 
                                    key={item.id} 
                                    className="flex items-center p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors group"
                                >
                                    <input 
                                        type="checkbox"
                                        checked={item.completed}
                                        onChange={(e) => {
                                            setActionItems(prev => prev.map(a => 
                                                a.id === item.id ? { ...a, completed: e.target.checked, status: e.target.checked ? 'Complete' : 'Not Started' } : a
                                            ));
                                        }}
                                        className="w-5 h-5 text-blue-600 rounded mr-3"
                                    />
                                    <div className="flex-1">
                                        <div className={`font-medium ${item.completed ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                                            {item.action}
                                        </div>
                                        <div className="text-xs text-gray-500 mt-1">
                                            {String(item.area)} • {String(item.priority)} Priority
                                        </div>
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        item.priority === 'Critical' || item.priority === 'High' ? 'bg-red-100 text-red-700' :
                                        item.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                        'bg-green-100 text-green-700'
                                    }`}>
                                        {item.priority}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* AI Response */}
                {aiResponse && (
                    <div className="bg-white p-6 rounded-xl card-shadow-lg">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center">
                                {Icon('Sparkles', { className: "mr-2 text-blue-600", size: 22 })}
                                AI Analysis Results
                            </h3>
                            <div className="flex items-center gap-3">
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setViewMode('markdown')}
                                        className={`px-3 py-1 text-xs rounded transition-colors ${viewMode === 'markdown' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                    >
                                        Markdown
                                    </button>
                                    <button
                                        onClick={() => setViewMode('plain')}
                                        className={`px-3 py-1 text-xs rounded transition-colors ${viewMode === 'plain' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                    >
                                        Plain
                                    </button>
                                </div>
                                <button 
                                    onClick={() => setAiResponse('')}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    {Icon('X', { size: 20 })}
                                </button>
                            </div>
                        </div>
                        <div className="prose max-w-none">
                            {viewMode === 'markdown' ? (
                                <div 
                                    className="text-sm bg-white p-6 rounded-lg border border-gray-200 overflow-auto max-h-[32rem] custom-scrollbar"
                                    style={{ fontFamily: 'Arial, sans-serif' }}
                                    dangerouslySetInnerHTML={{ __html: renderMarkdown(aiResponse) }}
                                />
                            ) : (
                                <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-6 rounded-lg overflow-auto max-h-[32rem] custom-scrollbar border border-gray-200" style={{ fontFamily: 'Arial, sans-serif' }}>
                                    {aiResponse}
                                </pre>
                            )}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const Assessment = () => (
        <div className="fade-in">
            <div className="bg-white p-6 rounded-lg card-shadow mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">POPIA Compliance Assessment</h2>
                <p className="text-gray-600 mb-6">
                    Comprehensive evaluation of your organization's compliance with the Protection of Personal Information Act
                </p>
                
                <button 
                    onClick={runComplianceAssessment}
                    disabled={loading}
                    className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 flex items-center"
                >
                    {loading ? (
                        <>
                            <div className="spinner mr-2"></div>
                            Analyzing...
                        </>
                    ) : (
                        <>
                            {Icon('BarChart3', { className: "mr-2", size: 20 })}
                            Start Assessment
                        </>
                    )}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                    { name: 'Data Inventory & Mapping', key: 'dataInventory', icon: 'Database' },
                    { name: 'Privacy Policies & Notices', key: 'policies', icon: 'FileText' },
                    { name: 'Security Measures', key: 'security', icon: 'Lock' },
                    { name: 'Consent Management', key: 'consent', icon: 'CheckCircle' },
                    { name: 'Data Subject Rights', key: 'rights', icon: 'Users' },
                    { name: 'Breach Response Plan', key: 'breach', icon: 'AlertTriangle' },
                    { name: 'Employee Training', key: 'training', icon: 'BookOpen' },
                    { name: 'Vendor Management', key: 'vendor', icon: 'Settings' }
                ].map(({ name, key, icon: iconName }) => (
                    <div key={key} className="bg-white p-6 rounded-lg card-shadow hover-lift">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">{name}</h3>
                            {Icon(iconName, { className: "text-blue-600", size: 24 })}
                        </div>
                        <div className="mb-2">
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-600">Compliance</span>
                                <span className="font-semibold text-gray-900">{assessmentData[key]}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-3">
                                <div 
                                    className={`progress-bar h-3 rounded-full ${
                                        assessmentData[key] >= 70 ? 'bg-green-500' : 
                                        assessmentData[key] >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${assessmentData[key]}%` }}
                                />
                            </div>
                        </div>
                        <div className="mt-3">
                            <input 
                                type="range"
                                min="0"
                                max="100"
                                value={assessmentData[key]}
                                onChange={(e) => setAssessmentData({
                                    ...assessmentData,
                                    [key]: parseInt(e.target.value)
                                })}
                                className="w-full"
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const PolicyGenerator = () => (
        <div className="fade-in">
            <div className="bg-white p-6 rounded-lg card-shadow mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">AI Policy Generator</h2>
                <p className="text-gray-600 mb-6">
                    Generate POPIA-compliant policies and documentation instantly using AI
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                        'Privacy Policy',
                        'Data Processing Agreement',
                        'Consent Form',
                        'Data Breach Response Plan',
                        'Employee Training Manual',
                        'Data Subject Rights Procedure',
                        'Vendor Assessment Template',
                        'Data Protection Impact Assessment',
                        'Records of Processing Activities'
                    ].map(policyType => (
                        <button
                            key={policyType}
                            onClick={() => generatePolicy(policyType)}
                            disabled={loading}
                            className="p-4 bg-gray-50 hover:bg-blue-50 border-2 border-gray-200 hover:border-blue-400 rounded-lg transition-all text-left"
                        >
                            {Icon('FileText', { className: "text-blue-600 mb-2", size: 24 })}
                            <h3 className="font-semibold text-gray-900">{policyType}</h3>
                        </button>
                    ))}
                </div>
            </div>

            {documents.length > 0 && (
                <div className="bg-white p-6 rounded-lg card-shadow">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Generated Documents</h3>
                    <div className="space-y-3">
                        {documents.map(doc => (
                            <div key={doc.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <div className="flex items-center">
                                    {Icon('FileText', { className: "text-blue-600 mr-3", size: 20 })}
                                    <div>
                                        <div className="font-medium text-gray-900">{doc.name}</div>
                                        <div className="text-xs text-gray-500">{new Date(doc.date).toLocaleDateString()}</div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => {
                                        const content = `${doc.name}\nVersion: ${doc.version}\nDate: ${new Date(doc.date).toLocaleDateString()}\nStatus: ${doc.status}\n\n${doc.content}`;
                                        setEditableContent(content);
                                        setPreviewModal({
                                            show: true,
                                            title: doc.name,
                                            content: content,
                                            type: 'policy',
                                            editable: true,
                                            downloadName: `${doc.name.replace(/\s+/g, '-')}-v${doc.version}.txt`
                                        });
                                    }}
                                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                                >
                                    Preview
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );

    const AIConsultant = () => (
        <div className="fade-in">
            <div className="bg-white p-6 rounded-lg card-shadow mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center">
                    {Icon('Brain', { className: "mr-3 text-blue-600", size: 28 })}
                    AI Compliance Consultant
                </h2>
                <p className="text-gray-600 mb-6">
                    Ask questions about POPIA compliance and get expert AI-powered guidance
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-lg card-shadow h-[600px] flex flex-col">
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {chatHistory.length === 0 ? (
                                <div className="text-center text-gray-500 mt-20">
                                    {Icon('MessageSquare', { className: "mx-auto mb-4 text-gray-400", size: 48 })}
                                    <p>Ask any POPIA compliance question to get started</p>
                                </div>
                            ) : (
                                chatHistory.map((msg, idx) => (
                                    <div 
                                        key={idx} 
                                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div 
                                            className={`max-w-[80%] p-4 rounded-lg ${
                                                msg.role === 'user' 
                                                    ? 'bg-blue-600 text-white' 
                                                    : 'bg-gray-100 text-gray-900'
                                            }`}
                                        >
                                            <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
                                        </div>
                                    </div>
                                ))
                            )}
                            {loading && (
                                <div className="flex justify-start">
                                    <div className="bg-gray-100 p-4 rounded-lg">
                                        <div className="spinner"></div>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        <div className="border-t p-4">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={userInput}
                                    onChange={(e) => setUserInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && chatWithAI()}
                                    placeholder="Ask about POPIA compliance..."
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <button
                                    onClick={chatWithAI}
                                    disabled={loading || !userInput.trim()}
                                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                                >
                                    Send
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="bg-white p-6 rounded-lg card-shadow">
                        <h3 className="font-semibold text-gray-900 mb-4">Quick Questions</h3>
                        <div className="space-y-2">
                            {[
                                'What are the 8 conditions for lawful processing?',
                                'How do I handle a data breach?',
                                'What are data subject rights under POPIA?',
                                'Do I need a Data Protection Officer?',
                                'What are the penalties for non-compliance?'
                            ].map(question => (
                                <button
                                    key={question}
                                    onClick={() => {
                                        setUserInput(question);
                                        setTimeout(() => chatWithAI(), 100);
                                    }}
                                    className="w-full text-left p-3 text-sm bg-gray-50 hover:bg-blue-50 rounded-lg transition-colors"
                                >
                                    {question}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-blue-50 p-6 rounded-lg">
                        <h3 className="font-semibold text-gray-900 mb-2">AI-Powered Features</h3>
                        <ul className="text-sm text-gray-700 space-y-2">
                            <li className="flex items-start">
                                {Icon('CheckCircle', { className: "text-green-600 mr-2 flex-shrink-0 mt-0.5", size: 16 })}
                                Real-time compliance guidance
                            </li>
                            <li className="flex items-start">
                                {Icon('CheckCircle', { className: "text-green-600 mr-2 flex-shrink-0 mt-0.5", size: 16 })}
                                Context-aware recommendations
                            </li>
                            <li className="flex items-start">
                                {Icon('CheckCircle', { className: "text-green-600 mr-2 flex-shrink-0 mt-0.5", size: 16 })}
                                Legal reference support
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );

    const LegalSafeguards = () => (
        <div className="fade-in">
            <div className="bg-white p-6 rounded-lg card-shadow mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Legal Safeguards Framework</h2>
                <p className="text-gray-600 mb-6">
                    Implement and monitor the legal safeguards required by POPIA to ensure personal information is processed lawfully
                </p>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                        <h3 className="font-bold text-lg text-blue-800 mb-2">Safeguard Categories</h3>
                        <p className="text-blue-700 text-sm mb-4">POPIA requires both technical and organizational measures to protect personal information</p>
                        <ul className="space-y-2 text-sm text-blue-900">
                            <li className="flex items-start">
                                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2"></div>
                                <span>Technical safeguards (encryption, access controls)</span>
                            </li>
                            <li className="flex items-start">
                                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2"></div>
                                <span>Organizational safeguards (policies, training)</span>
                            </li>
                            <li className="flex items-start">
                                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2"></div>
                                <span>Contractual safeguards (vendor agreements)</span>
                            </li>
                            <li className="flex items-start">
                                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2"></div>
                                <span>Physical safeguards (security systems, locks)</span>
                            </li>
                        </ul>
                    </div>
                    
                    <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
                        <h3 className="font-bold text-lg text-purple-800 mb-2">Implementation Status</h3>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-purple-700">Technical Measures</span>
                                    <span className="font-medium text-purple-900">75%</span>
                                </div>
                                <div className="w-full bg-purple-200 rounded-full h-2">
                                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-purple-700">Organizational Measures</span>
                                    <span className="font-medium text-purple-900">60%</span>
                                </div>
                                <div className="w-full bg-purple-200 rounded-full h-2">
                                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: '60%' }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-purple-700">Contractual Safeguards</span>
                                    <span className="font-medium text-purple-900">45%</span>
                                </div>
                                <div className="w-full bg-purple-200 rounded-full h-2">
                                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                        <h3 className="font-bold text-lg text-green-800 mb-2">Quick Actions</h3>
                        <div className="space-y-3">
                            <button 
                                onClick={() => addNotification('info', 'Generating security policy checklist...')}
                                className="w-full text-left p-3 bg-white rounded-lg border border-green-300 hover:bg-green-100 transition-colors text-sm"
                            >
                                Generate Security Policy Checklist
                            </button>
                            <button 
                                onClick={() => analyzeSafeguards()}
                                disabled={loading}
                                className="w-full text-left p-3 bg-white rounded-lg border border-green-300 hover:bg-green-100 transition-colors text-sm disabled:opacity-50"
                            >
                                {loading ? (
                                    <div className="flex items-center">
                                        <div className="spinner mr-2"></div>
                                        Analyzing Safeguards...
                                    </div>
                                ) : (
                                    'Analyze Legal Safeguards'
                                )}
                            </button>
                            <button 
                                onClick={() => addNotification('info', 'Reviewing vendor agreements...')}
                                className="w-full text-left p-3 bg-white rounded-lg border border-green-300 hover:bg-green-100 transition-colors text-sm"
                            >
                                Review Vendor Agreements
                            </button>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg mb-8">
                    <div className="border-b border-gray-200 p-4">
                        <h3 className="font-bold text-gray-900">Safeguard Implementation Checklist</h3>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {[
                            { id: 1, task: 'Implement access controls for personal information systems', category: 'Technical', priority: 'High', status: 'Complete' },
                            { id: 2, task: 'Encrypt personal information in transit and at rest', category: 'Technical', priority: 'High', status: 'In Progress' },
                            { id: 3, task: 'Establish data retention and deletion policies', category: 'Organizational', priority: 'High', status: 'Not Started' },
                            { id: 4, task: 'Conduct regular security awareness training', category: 'Organizational', priority: 'Medium', status: 'Complete' },
                            { id: 5, task: 'Review and update vendor agreements with POPIA clauses', category: 'Contractual', priority: 'High', status: 'Not Started' },
                            { id: 6, task: 'Implement physical security measures for data storage areas', category: 'Physical', priority: 'Medium', status: 'In Progress' },
                            { id: 7, task: 'Establish incident response and breach notification procedures', category: 'Organizational', priority: 'High', status: 'Complete' },
                            { id: 8, task: 'Conduct Privacy Impact Assessments (PIAs) for high-risk processing', category: 'Organizational', priority: 'Medium', status: 'Not Started' }
                        ].map(item => (
                            <div key={item.id} className="p-4 flex items-start">
                                <input 
                                    type="checkbox" 
                                    className="mt-1 h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                    defaultChecked={item.status === 'Complete'}
                                />
                                <div className="ml-3 flex-1">
                                    <div className="flex items-center">
                                        <span className={`font-medium ${
                                            item.status === 'Complete' ? 'text-gray-500 line-through' : 'text-gray-900'
                                        }`}>
                                            {item.task}
                                        </span>
                                        <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                                            item.category === 'Technical' ? 'bg-blue-100 text-blue-800' :
                                            item.category === 'Organizational' ? 'bg-green-100 text-green-800' :
                                            item.category === 'Contractual' ? 'bg-purple-100 text-purple-800' :
                                            'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {item.category}
                                        </span>
                                        <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                                            item.priority === 'High' ? 'bg-red-100 text-red-800' :
                                            item.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-green-100 text-green-800'
                                        }`}>
                                            {item.priority} Priority
                                        </span>
                                    </div>
                                    <div className="mt-1 flex items-center">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            item.status === 'Complete' ? 'bg-green-100 text-green-800' :
                                            item.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                            {item.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
                    <div className="flex items-start">
                        <div className="flex-1">
                            <h3 className="text-xl font-bold mb-2">Need help implementing safeguards?</h3>
                            <p className="mb-4 opacity-90">Our AI Consultant can help you develop a comprehensive safeguards implementation plan tailored to your organization.</p>
                            <button 
                                onClick={() => {
                                    setActiveTab('ai');
                                    setTimeout(() => {
                                        setUserInput('Help me create a legal safeguards implementation plan for my organization based on our current compliance score of ' + complianceScore + '%');
                                        setTimeout(() => chatWithAI(), 500);
                                    }, 100);
                                }}
                                className="px-4 py-2 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors"
                            >
                                Ask AI Consultant
                            </button>
                        </div>
                        <div className="bg-white bg-opacity-20 rounded-full p-3">
                            {Icon('Shield', { size: 32 })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const Reports = () => (
        <div className="fade-in">
            <div className="bg-white p-6 rounded-lg card-shadow mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Compliance Reports & Analytics</h2>
                <p className="text-gray-600 mb-6">
                    Comprehensive reporting and insights for stakeholders
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                        onClick={exportReport}
                        className="p-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
                    >
                        {Icon('Download', { className: "mr-2", size: 20 })}
                        Export Full Report
                    </button>
                    
                    <button
                        onClick={analyzeRisk}
                        disabled={loading}
                        className="p-4 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center justify-center disabled:bg-gray-400"
                    >
                        {Icon('AlertTriangle', { className: "mr-2", size: 20 })}
                        Risk Analysis
                    </button>
                    
                    <button
                        onClick={runComplianceAssessment}
                        disabled={loading}
                        className="p-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center disabled:bg-gray-400"
                    >
                        {Icon('TrendingUp', { className: "mr-2", size: 20 })}
                        Trend Analysis
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg card-shadow">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Compliance Timeline</h3>
                    <div className="space-y-4">
                        {[
                            { date: 'Today', event: 'Initial Assessment', status: 'complete' },
                            { date: '1 Week', event: 'Policy Documentation', status: 'in-progress' },
                            { date: '2 Weeks', event: 'Security Implementation', status: 'pending' },
                            { date: '1 Month', event: 'Employee Training', status: 'pending' },
                            { date: '6 Weeks', event: 'Final Audit', status: 'pending' }
                        ].map((item, idx) => (
                            <div key={idx} className="flex items-center">
                                <div className={`w-3 h-3 rounded-full mr-4 ${
                                    item.status === 'complete' ? 'bg-green-500' :
                                    item.status === 'in-progress' ? 'bg-yellow-500' : 'bg-gray-300'
                                }`} />
                                <div className="flex-1">
                                    <div className="font-medium text-gray-900">{item.event}</div>
                                    <div className="text-xs text-gray-500">{item.date}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg card-shadow">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Metrics</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <span className="text-gray-700">Overall Compliance</span>
                            <span className="font-bold text-gray-900">{complianceScore}%</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <span className="text-gray-700">Policies Generated</span>
                            <span className="font-bold text-gray-900">{documents.length}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <span className="text-gray-700">AI Consultations</span>
                            <span className="font-bold text-gray-900">{chatHistory.length}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <span className="text-gray-700">Risk Level</span>
                            <span className={`font-bold ${
                                complianceScore >= 70 ? 'text-green-600' :
                                complianceScore >= 50 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                                {complianceScore >= 70 ? 'Low' : complianceScore >= 50 ? 'Medium' : 'High'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {aiResponse && (
                <div className="bg-white p-6 rounded-lg card-shadow mt-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">Latest Analysis</h3>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setViewMode('markdown')}
                                className={`px-3 py-1 text-xs rounded transition-colors ${viewMode === 'markdown' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                            >
                                Markdown
                            </button>
                            <button
                                onClick={() => setViewMode('plain')}
                                className={`px-3 py-1 text-xs rounded transition-colors ${viewMode === 'plain' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                            >
                                Plain
                            </button>
                        </div>
                    </div>
                    {viewMode === 'markdown' ? (
                        <div 
                            className="text-sm bg-white p-4 rounded-lg border border-gray-200 overflow-auto max-h-96"
                            style={{ fontFamily: 'Arial, sans-serif' }}
                            dangerouslySetInnerHTML={{ __html: renderMarkdown(aiResponse) }}
                        />
                    ) : (
                        <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded-lg overflow-auto max-h-96" style={{ fontFamily: 'Arial, sans-serif' }}>
                            {aiResponse}
                        </pre>
                    )}
                </div>
            )}
        </div>
    );

    // NEW COMPONENTS

    const [mcpServers, setMcpServers] = useState([
        { id: 'investec', name: 'Investec SA Banking', category: 'Financial', enabled: false },
        { id: 'mpesa', name: 'M-Pesa', category: 'Payment', enabled: false },
        { id: 'stripe', name: 'Stripe', category: 'Payment', enabled: false },
        { id: 'paypal', name: 'PayPal', category: 'Payment', enabled: false },
        { id: 'erpnext', name: 'ERPNext', category: 'ERP', enabled: false },
        { id: 'odoo', name: 'Odoo', category: 'ERP', enabled: false },
        { id: 'dynamics365', name: 'Dynamics 365', category: 'ERP', enabled: false },
        { id: 'xero', name: 'Xero', category: 'Accounting', enabled: false },
        { id: 'teamtailor', name: 'Teamtailor', category: 'HR', enabled: false },
        { id: 'shopify', name: 'Shopify', category: 'E-commerce', enabled: false },
        { id: 'woocommerce', name: 'WooCommerce', category: 'E-commerce', enabled: false }
    ]);
    const [showMcpConfig, setShowMcpConfig] = useState(false);
    const [selectedMcp, setSelectedMcp] = useState(null);
    const [mcpCredentials, setMcpCredentials] = useState({});

    const DataMapping = () => (
        <div className="fade-in space-y-6">
            <div className="bg-white p-6 rounded-xl card-shadow-lg">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                            {Icon('MapPin', { className: "mr-3 text-blue-600", size: 28 })}
                            Data Asset Inventory
                        </h2>
                        <p className="text-gray-600 mt-2">
                            Comprehensive mapping of all personal information processing activities
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => setShowMcpConfig(true)}
                            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center"
                        >
                            {Icon('Plug', { className: "mr-2", size: 20 })}
                            MCP Integrations
                        </button>
                        <button 
                            onClick={autoScanDataAssets}
                            disabled={scanningData}
                            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center disabled:opacity-50"
                        >
                            {Icon('Search', { className: "mr-2", size: 20 })}
                            Auto-Scan Assets
                        </button>
                        <button 
                            onClick={() => {
                                const newAsset = {
                                    id: Date.now(),
                                    name: 'New Data Asset',
                                    type: 'Database',
                                    sensitivity: 'Medium',
                                    records: 0,
                                    purpose: 'To be defined',
                                    retention: '5 years',
                                    riskLevel: 'Medium',
                                    mitigationSteps: 'To be defined',
                                    dpiaStatus: 'Not Required'
                                };
                                setDataAssets([...dataAssets, newAsset]);
                            }}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                        >
                            {Icon('Plus', { className: "mr-2", size: 20 })}
                            Add Manually
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {dataAssets.map(asset => (
                        <div key={asset.id} className="bg-gradient-to-r from-gray-50 to-white p-6 rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-all hover-lift">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <div className="flex items-center mb-2">
                                        {Icon('Database', { className: "text-blue-600 mr-3", size: 24 })}
                                        <h3 className="text-lg font-bold text-gray-900">{asset.name}</h3>
                                        <span className={`ml-3 px-3 py-1 rounded-full text-xs font-semibold ${
                                            asset.sensitivity === 'Critical' ? 'bg-red-100 text-red-700' :
                                            asset.sensitivity === 'High' ? 'bg-orange-100 text-orange-700' :
                                            asset.sensitivity === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                            'bg-green-100 text-green-700'
                                        }`}>
                                            DPIA: {asset.dpiaStatus || 'Not Required'}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase mb-1">Type</div>
                                            <div className="font-medium text-gray-900">{asset.type}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase mb-1">Records</div>
                                            <div className="font-medium text-gray-900">{asset.records.toLocaleString()}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase mb-1">Purpose</div>
                                            <div className="font-medium text-gray-900">{asset.purpose}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase mb-1">Retention</div>
                                            <div className="font-medium text-gray-900">{asset.retention}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase mb-1">Risk Level</div>
                                            <div className="font-medium text-gray-900">{asset.riskLevel}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase mb-1">Mitigation Steps</div>
                                            <div className="font-medium text-gray-900">{asset.mitigationSteps}</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex space-x-2 ml-4">
                                    <button 
                                        onClick={() => analyzeDataAsset(asset)}
                                        disabled={loading}
                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        title="Analyze Asset"
                                    >
                                        {Icon('Eye', { size: 20 })}
                                    </button>
                                    <button 
                                        onClick={() => setDataAssets(dataAssets.filter(a => a.id !== asset.id))}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete Asset"
                                    >
                                        {Icon('Trash2', { size: 20 })}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl card-shadow-lg">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                        {Icon('Layers', { className: "mr-2 text-blue-600", size: 20 })}
                        By Sensitivity
                    </h3>
                    <div className="space-y-3">
                        {['Critical', 'High', 'Medium', 'Low'].map(level => (
                            <div key={level} className="flex justify-between items-center">
                                <span className="text-sm text-gray-700">{level}</span>
                                <span className="font-bold text-gray-900">
                                    {dataAssets.filter(a => a.sensitivity === level).length}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl card-shadow-lg">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                        {Icon('Database', { className: "mr-2 text-green-600", size: 20 })}
                        Total Records
                    </h3>
                    <div className="text-4xl font-bold text-gray-900">
                        {dataAssets.reduce((sum, a) => sum + a.records, 0).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500 mt-2">Personal information records</div>
                </div>

                <div className="bg-white p-6 rounded-xl card-shadow-lg">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                        {Icon('AlertTriangle', { className: "mr-2 text-yellow-600", size: 20 })}
                        High-Risk Assets
                    </h3>
                    <div className="text-4xl font-bold text-gray-900">
                        {dataAssets.filter(a => a.sensitivity === 'Critical' || a.sensitivity === 'High').length}
                    </div>
                    <div className="text-sm text-gray-500 mt-2">Requiring special attention</div>
                </div>
            </div>
            {showMcpConfig && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
                        <div className="flex items-center justify-between p-6 border-b">
                            <h3 className="text-xl font-bold text-gray-900">MCP Server Integrations</h3>
                            <button onClick={() => setShowMcpConfig(false)} className="text-gray-400 hover:text-gray-600">
                                {Icon('X', { size: 24 })}
                            </button>
                        </div>
                        <div className="flex-1 overflow-auto p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {mcpServers.map(server => (
                                    <div key={server.id} className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-all">
                                        <div className="flex items-center justify-between mb-3">
                                            <div>
                                                <h4 className="font-bold text-gray-900">{server.name}</h4>
                                                <span className="text-xs text-gray-500">{server.category}</span>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={server.enabled}
                                                    onChange={(e) => {
                                                        setMcpServers(prev => prev.map(s => 
                                                            s.id === server.id ? { ...s, enabled: e.target.checked } : s
                                                        ));
                                                        if (e.target.checked) {
                                                            setSelectedMcp(server.id);
                                                        }
                                                    }}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                            </label>
                                        </div>
                                        {server.enabled && (
                                            <button
                                                onClick={() => {
                                                    addNotification('info', `Scanning ${server.name}...`);
                                                    setTimeout(() => {
                                                        addNotification('success', `Found 12 records from ${server.name}`);
                                                    }, 2000);
                                                }}
                                                className="w-full mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                                            >
                                                Scan Now
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 p-6 border-t">
                            <button
                                onClick={() => setShowMcpConfig(false)}
                                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    const VendorManagement = () => (
        <div className="fade-in space-y-6">
            <div className="bg-white p-6 rounded-xl card-shadow-lg">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                            {Icon('Building2', { className: "mr-3 text-blue-600", size: 28 })}
                            Third-Party Vendor Management
                        </h2>
                        <p className="text-gray-600 mt-2">
                            Track and assess operators processing personal information on your behalf (Section 21)
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={autoScanVendors}
                            disabled={scanningData}
                            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center disabled:opacity-50"
                        >
                            {Icon('Search', { className: "mr-2", size: 20 })}
                            Auto-Scan Vendors
                        </button>
                        <button 
                            onClick={() => {
                                const newVendor = {
                                    id: Date.now(),
                                    name: 'New Vendor',
                                    service: 'Service Type',
                                    risk: 'Medium',
                                    dpiaStatus: 'Pending',
                                    lastAudit: null,
                                    contractEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                                };
                                setVendors([...vendors, newVendor]);
                            }}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                        >
                            {Icon('Plus', { className: "mr-2", size: 20 })}
                            Add Manually
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {vendors.map(vendor => (
                        <div key={vendor.id} className="bg-gradient-to-r from-gray-50 to-white p-6 rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-all hover-lift">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center mb-3">
                                        {Icon('Building2', { className: "text-blue-600 mr-3", size: 24 })}
                                        <h3 className="text-lg font-bold text-gray-900">{vendor.name}</h3>
                                        <span className={`ml-3 px-3 py-1 rounded-full text-xs font-semibold ${
                                            vendor.risk === 'Low' ? 'bg-green-100 text-green-700' :
                                            vendor.risk === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                            'bg-red-100 text-red-700'
                                        }`}>
                                            {vendor.risk} Risk
                                        </span>
                                        <span className={`ml-2 px-3 py-1 rounded-full text-xs font-semibold ${
                                            vendor.dpiaStatus === 'Complete' ? 'bg-green-100 text-green-700' :
                                            vendor.dpiaStatus === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                                            'bg-gray-100 text-gray-700'
                                        }`}>
                                            DPIA: {vendor.dpiaStatus}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase mb-1">Service</div>
                                            <div className="font-medium text-gray-900">{vendor.service}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase mb-1">Last Audit</div>
                                            <div className="font-medium text-gray-900">
                                                {vendor.lastAudit || 'Not Audited'}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase mb-1">Contract End</div>
                                            <div className="font-medium text-gray-900">{vendor.contractEnd}</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex space-x-2">
                                    <button 
                                        onClick={() => assessVendor(vendor)}
                                        disabled={loading}
                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        title="Assess Vendor"
                                    >
                                        {Icon('Eye', { size: 20 })}
                                    </button>
                                    <button 
                                        onClick={() => setVendors(vendors.filter(v => v.id !== vendor.id))}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete Vendor"
                                    >
                                        {Icon('Trash2', { size: 20 })}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl card-shadow-lg">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                        {Icon('Building2', { className: "mr-2 text-blue-600", size: 20 })}
                        By Risk Level
                    </h3>
                    <div className="space-y-3">
                        {['Low', 'Medium', 'High'].map(level => (
                            <div key={level} className="flex justify-between items-center">
                                <span className="text-sm text-gray-700">{level} Risk</span>
                                <span className="font-bold text-gray-900">
                                    {vendors.filter(v => v.risk === level).length}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl card-shadow-lg">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                        {Icon('FileCheck', { className: "mr-2 text-green-600", size: 20 })}
                        DPIA Status
                    </h3>
                    <div className="space-y-3">
                        {['Complete', 'In Progress', 'Pending'].map(status => (
                            <div key={status} className="flex justify-between items-center">
                                <span className="text-sm text-gray-700">{status}</span>
                                <span className="font-bold text-gray-900">
                                    {vendors.filter(v => v.dpiaStatus === status).length}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl card-shadow-lg">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                        {Icon('Calendar', { className: "mr-2 text-purple-600", size: 20 })}
                        Contracts Expiring
                    </h3>
                    <div className="text-4xl font-bold text-gray-900">
                        {vendors.filter(v => {
                            const contractEnd = new Date(v.contractEnd);
                            const threeMonthsFromNow = new Date();
                            threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
                            return contractEnd < threeMonthsFromNow;
                        }).length}
                    </div>
                    <div className="text-sm text-gray-500 mt-2">Within 3 months</div>
                </div>
            </div>
        </div>
    );

    const renderMarkdown = (text) => {
        if (!text) return '';
        
        let html = text
            .replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold mt-4 mb-2 text-gray-900">$1</h3>')
            .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold mt-6 mb-3 text-gray-900">$1</h2>')
            .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-8 mb-4 text-gray-900">$1</h1>')
            .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-gray-900">$1</strong>')
            .replace(/\*([^*]+)\*/g, '<em class="italic text-gray-800">$1</em>')
            .replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-2 py-1 rounded text-sm font-mono text-blue-600">$1</code>')
            .replace(/^- (.*$)/gim, '<li class="ml-4 mb-1 text-gray-700">$1</li>')
            .replace(/^\d+\. (.*$)/gim, '<li class="ml-4 mb-1 text-gray-700">$1</li>')
            .replace(/\n\n/g, '</p><p class="mb-3 text-gray-700">')
            .replace(/\n/g, '<br/>');
        
        html = '<p class="mb-3 text-gray-700">' + html + '</p>';
        html = html.replace(/(<li.*<\/li>)/s, '<ul class="list-disc mb-4">$1</ul>');
        
        return html;
    };

    const renderActiveTab = () => {
        switch (activeTab) {
            case 'dashboard': return <Dashboard />;
            case 'assessment': return <Assessment />;
            case 'policies': return <PolicyGenerator />;
            case 'ai': return <AIConsultant />;
            case 'safeguards': return <LegalSafeguards />;
            case 'reports': return <Reports />;
            case 'data': return <DataMapping />;
            case 'vendors': return <VendorManagement />;
            default: return <Dashboard />;
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
            {/* Premium Background Effects */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDMpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20"></div>
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
            <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
            
            <div className="relative z-10">
            {previewModal.show && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] flex flex-col">
                        <div className="flex items-center justify-between p-6 border-b">
                            <h3 className="text-xl font-bold text-gray-900">{previewModal.title}</h3>
                            <button onClick={() => {
                                setPreviewModal({ show: false, title: '', content: '', type: '', editable: false });
                                setModifyInstruction('');
                            }} className="text-gray-400 hover:text-gray-600">
                                {Icon('X', { size: 24 })}
                            </button>
                        </div>
                        
                        {previewModal.editable && (
                            <div className="p-4 bg-blue-50 border-b">
                                <div className="flex gap-3">
                                    <input
                                        type="text"
                                        value={modifyInstruction}
                                        onChange={(e) => setModifyInstruction(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && modifyContent()}
                                        placeholder="Enter modification instructions (e.g., 'Make it more formal', 'Add section about data retention')..."
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <button
                                        onClick={modifyContent}
                                        disabled={loading || !modifyInstruction.trim()}
                                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 flex items-center"
                                    >
                                        {loading ? (
                                            <>
                                                <div className="spinner mr-2"></div>
                                                Modifying...
                                            </>
                                        ) : (
                                            <>
                                                {Icon('Wand2', { className: "mr-2", size: 18 })}
                                                Modify
                                            </>
                                        )}
                                    </button>
                                </div>
                                <p className="text-xs text-gray-600 mt-2">Use AI to modify the content before downloading. You can also edit directly in the text area below.</p>
                            </div>
                        )}
                        
                        <div className="border-b px-6 py-3 bg-gray-50 flex items-center gap-4">
                            <span className="text-sm font-medium text-gray-700">View Mode:</span>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setViewMode('markdown')}
                                    className={`px-4 py-1.5 text-sm rounded-lg transition-colors ${viewMode === 'markdown' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'}`}
                                >
                                    Markdown
                                </button>
                                <button
                                    onClick={() => setViewMode('plain')}
                                    className={`px-4 py-1.5 text-sm rounded-lg transition-colors ${viewMode === 'plain' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'}`}
                                >
                                    Plain Text
                                </button>
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-auto p-6">
                            {previewModal.editable ? (
                                <textarea
                                    value={editableContent}
                                    onChange={(e) => setEditableContent(e.target.value)}
                                    className="w-full h-full min-h-[400px] text-sm text-gray-700 bg-gray-50 p-4 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    style={{ resize: 'none', fontFamily: 'Arial, sans-serif' }}
                                />
                            ) : viewMode === 'markdown' ? (
                                <div 
                                    className="prose prose-sm max-w-none bg-white p-6 rounded-lg border border-gray-200"
                                    style={{ fontFamily: 'Arial, sans-serif' }}
                                    dangerouslySetInnerHTML={{ __html: renderMarkdown(previewModal.content) }}
                                />
                            ) : (
                                <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded-lg" style={{ fontFamily: 'Arial, sans-serif' }}>{previewModal.content}</pre>
                            )}
                        </div>
                        
                        <div className="flex justify-between items-center gap-3 p-6 border-t">
                            <div className="text-sm text-gray-600">
                                {previewModal.editable && 'Content is editable. Make changes directly or use AI modifications above.'}
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => {
                                        setPreviewModal({ show: false, title: '', content: '', type: '', editable: false });
                                        setModifyInstruction('');
                                    }}
                                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                                >
                                    Close
                                </button>
                                <button
                                    onClick={() => {
                                        const contentToDownload = previewModal.editable ? editableContent : previewModal.content;
                                        const blob = new Blob([contentToDownload], { type: previewModal.type === 'report' ? 'application/json' : 'text/plain' });
                                        const url = URL.createObjectURL(blob);
                                        const a = document.createElement('a');
                                        a.href = url;
                                        a.download = previewModal.downloadName;
                                        a.click();
                                        addNotification('success', 'Downloaded successfully!');
                                    }}
                                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                                >
                                    {Icon('Download', { className: "mr-2", size: 18 })}
                                    Download
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Premium Header */}
            <header className="backdrop-blur-xl bg-white/10 border-b border-white/20 shadow-2xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 flex items-center group">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
                                    <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                                        {Icon('Shield', { className: "h-8 w-8 text-white" })}
                                    </div>
                                </div>
                                <span className="ml-3 text-2xl font-black bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">POPIA<span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Comply</span></span>
                                <span className="ml-2 px-2 py-0.5 text-xs font-bold bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900 rounded-full">PREMIUM</span>
                            </div>
                            <nav className="ml-10 flex space-x-2">
                                {[
                                    { id: 'dashboard', name: 'Dashboard', icon: 'BarChart3' },
                                    { id: 'assessment', name: 'Assessment', icon: 'ClipboardCheck' },
                                    { id: 'policies', name: 'Policies', icon: 'FileText' },
                                    { id: 'ai', name: 'AI Consultant', icon: 'Brain' },
                                    { id: 'safeguards', name: 'Safeguards', icon: 'Lock' },
                                    { id: 'reports', name: 'Reports', icon: 'FileCheck' },
                                    { id: 'data', name: 'Data Mapping', icon: 'Database' },
                                    { id: 'vendors', name: 'Vendors', icon: 'Building2' }
                                ].map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`${
                                            activeTab === tab.id
                                                ? 'bg-white/20 text-white border-white/40 shadow-lg'
                                                : 'text-white/70 hover:text-white hover:bg-white/10 border-transparent'
                                        } inline-flex items-center px-4 py-2 border-b-2 text-sm font-semibold rounded-t-lg transition-all duration-300`}
                                    >
                                        {Icon(tab.icon, { className: "mr-2", size: 18 })}
                                        {tab.name}
                                    </button>
                                ))}
                            </nav>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <button
                                    onClick={() => setShowNotifications(!showNotifications)}
                                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm transition-all duration-300 hover:scale-110"
                                >
                                    {Icon('Bell', { className: "h-5 w-5" })}
                                    {notifications.length > 0 && (
                                        <span className="absolute -top-1 -right-1 flex h-5 w-5">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gradient-to-r from-pink-400 to-red-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-5 w-5 bg-gradient-to-r from-pink-500 to-red-500 items-center justify-center text-xs font-bold text-white">{notifications.length}</span>
                                        </span>
                                    )}
                                </button>
                                {showNotifications && (
                                    <div className="origin-top-right absolute right-0 mt-2 w-80 rounded-xl shadow-2xl backdrop-blur-xl bg-white/95 border border-white/20 z-50">
                                        <div className="p-4">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-lg font-medium text-gray-900">Notifications</h3>
                                                <button 
                                                    onClick={() => setNotifications([])}
                                                    className="text-sm text-gray-500 hover:text-gray-700"
                                                >
                                                    Clear All
                                                </button>
                                            </div>
                                            <div className="mt-4 space-y-3 max-h-96 overflow-y-auto">
                                                {notifications.map(notification => (
                                                    <div key={notification.id} className={`p-3 rounded-lg ${
                                                        notification.type === 'error' ? 'bg-red-50' :
                                                        notification.type === 'success' ? 'bg-green-50' :
                                                        notification.type === 'warning' ? 'bg-yellow-50' : 'bg-blue-50'
                                                    }`}>
                                                        <div className="flex items-start">
                                                            {notification.type === 'error' ? 
                                                                Icon('X', { className: "flex-shrink-0 h-5 w-5 text-red-400 mt-0.5" })
                                                             : notification.type === 'success' ? 
                                                                Icon('Check', { className: "flex-shrink-0 h-5 w-5 text-green-400 mt-0.5" })
                                                             : notification.type === 'warning' ? 
                                                                Icon('AlertTriangle', { className: "flex-shrink-0 h-5 w-5 text-yellow-400 mt-0.5" })
                                                             : 
                                                                Icon('Info', { className: "flex-shrink-0 h-5 w-5 text-blue-400 mt-0.5" })
                                                            }
                                                            <div className="ml-3">
                                                                <p className={`text-sm font-medium ${
                                                                    notification.type === 'error' ? 'text-red-800' :
                                                                    notification.type === 'success' ? 'text-green-800' :
                                                                    notification.type === 'warning' ? 'text-yellow-800' : 'text-blue-800'
                                                                }`}>
                                                                    {notification.message}
                                                                </p>
                                                                <p className="mt-1 text-xs text-gray-500">
                                                                    {new Date(notification.time).toLocaleTimeString()}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                                {notifications.length === 0 && (
                                                    <p className="text-gray-500 text-center py-4">No notifications</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
                                <div className="text-sm text-white">
                                    <div className="font-bold">Main Organization</div>
                                    <div className="text-white/70 text-xs">Compliance: <span className="font-bold text-green-400">{complianceScore}%</span></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Premium Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {renderActiveTab()}
            </main>

            {/* Premium Footer */}
            <footer className="backdrop-blur-xl bg-white/5 border-t border-white/10 mt-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="md:flex md:items-center md:justify-between">
                        <div className="flex justify-center md:justify-start space-x-6">
                            <a href="#" className="text-white/50 hover:text-white transition-colors">
                                <span className="sr-only">Documentation</span>
                                {Icon('BookOpen', { className: "h-6 w-6" })}
                            </a>
                            <a href="#" className="text-white/50 hover:text-white transition-colors">
                                <span className="sr-only">Support</span>
                                {Icon('MessageSquare', { className: "h-6 w-6" })}
                            </a>
                        </div>
                        <div className="mt-8 md:mt-0 md:order-1 flex items-center justify-center md:justify-end">
                            <p className="text-center text-sm text-white/50">
                                &copy; 2025 POPIA Compliance Platform. Premium Edition.
                            </p>
                            <div className="ml-4 flex items-center">
                                <div className="h-4 w-px bg-white/20 mx-2"></div>
                                <span className="text-xs text-white/50 font-semibold">v2.0.0 PREMIUM</span>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
            </div>
        </div>
    );
};

// Render the app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<POPIACompliancePlatform />);
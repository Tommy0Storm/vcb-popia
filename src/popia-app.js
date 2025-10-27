const { useState, useEffect, useRef, useMemo } = React;
const { 
    Shield, FileText, AlertTriangle, CheckCircle, BarChart3, Users, 
    Lock, Download, Upload, Brain, Settings, ChevronRight, TrendingUp,
    BookOpen, MessageSquare, Clock, Target, Award, Database, MapPin,
    Building2, Calendar, Zap, Activity, FileCheck, Sparkles, Network,
    ClipboardCheck, Search, Filter, ArrowRight, Info, Bell, Check, X,
    Eye, Edit, Trash2, Plus, Save, RefreshCw, ExternalLink, Layers 
} = lucide;

// Wrap the component in an IIFE (Immediately Invoked Function Expression)
// to ensure it executes when the script loads
(() => {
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

        const callClaudeAPI = async (prompt, systemPrompt = '') => {
            setLoading(true);
            try {
                const response = await fetch("https://api.anthropic.com/v1/messages", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        model: "claude-sonnet-4-20250514",
                        max_tokens: 3000,
                        system: systemPrompt || "You are a POPIA (Protection of Personal Information Act) compliance expert for South Africa. Provide detailed, actionable, and legally accurate guidance on data protection and privacy compliance. Reference specific POPIA sections when relevant.",
                        messages: [
                            { role: "user", content: prompt }
                        ]
                    })
                });
                
                if (!response.ok) {
                    throw new Error(`API request failed: ${response.status}`);
                }
                
                const data = await response.json();
                const claudeResponse = data.content[0].text;
                setLoading(false);
                return claudeResponse;
            } catch (error) {
                setLoading(false);
                console.error('AI API Error:', error);
                addNotification('error', 'Failed to connect to AI service. Please check your connection.');
                return "Error connecting to AI service. Please try again later.";
            }
        };

        const runComplianceAssessment = async () => {
            setLoading(true);
            addNotification('info', 'Starting comprehensive POPIA compliance assessment...');
            
            const prompt = `Conduct a comprehensive POPIA compliance assessment for a South African organization. 
            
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

            const response = await callClaudeAPI(prompt);
            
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
            
            const prompt = `Generate a comprehensive, legally compliant ${policyType} for POPIA compliance in South Africa. 
            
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
            
            const policy = await callClaudeAPI(prompt);
            
            const newDoc = {
                id: Date.now(),
                name: `${policyType}`,
                type: policyType,
                content: policy,
                date: new Date().toISOString(),
                version: '1.0',
                status: 'Draft'
            };
            
            setDocuments([...documents, newDoc]);
            setAiResponse(policy);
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
            
            const contextualPrompt = `
Previous conversation context (last 10 messages):
${conversationContext}

Current organization compliance data:
- Overall Score: ${complianceScore}%
- Data Inventory: ${assessmentData.dataInventory}%
- Policies: ${assessmentData.policies}%
- Security: ${assessmentData.security}%
- Documents Generated: ${documents.length}

Provide helpful, specific advice about POPIA compliance. Reference POPIA sections when relevant. If the user asks about their specific situation, use the compliance data above to give tailored advice.`;
            
            const response = await callClaudeAPI(userInput, contextualPrompt);
            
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
            
            const analysis = await callClaudeAPI(prompt);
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
            
            const analysis = await callClaudeAPI(prompt);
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
            
            const analysis = await callClaudeAPI(prompt);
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
            
            const assessment = await callClaudeAPI(prompt);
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
            
            const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `POPIA-Compliance-Report-${selectedProject.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            addNotification('success', 'Report exported successfully!');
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
                React.createElement('div', { className: 'fade-in space-y-6' },
                    // Hero Stats
                    React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6' },
                        React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg hover-lift stat-card' },
                            React.createElement('div', { className: 'flex items-center justify-between mb-3' },
                                React.createElement('span', { className: 'text-sm font-semibold text-gray-600 uppercase tracking-wide' }, 'Compliance Score'),
                                React.createElement('div', { className: `p-2 rounded-lg ${complianceScore >= 80 ? 'bg-green-100' : complianceScore >= 60 ? 'bg-yellow-100' : 'bg-red-100'}` },
                                    React.createElement(Target, { className: `${complianceScore >= 80 ? 'text-green-600' : complianceScore >= 60 ? 'text-yellow-600' : 'text-red-600'}`, size: 20 })
                                )
                            ),
                            React.createElement('div', { className: 'flex items-end justify-between' },
                                React.createElement('div', null,
                                    React.createElement('div', { className: 'text-4xl font-bold text-gray-900' }, `${complianceScore}%`),
                                    React.createElement('div', { className: 'text-sm text-gray-500 mt-1 flex items-center' },
                                        complianceScore >= 80 ? 
                                        React.createElement(React.Fragment, null,
                                            React.createElement(CheckCircle, { size: 14, className: 'mr-1 text-green-600' }),
                                            'Excellent'
                                        ) : complianceScore >= 60 ? 
                                        React.createElement(React.Fragment, null,
                                            React.createElement(Activity, { size: 14, className: 'mr-1 text-yellow-600' }),
                                            'Good Progress'
                                        ) : 
                                        React.createElement(React.Fragment, null,
                                            React.createElement(AlertTriangle, { size: 14, className: 'mr-1 text-red-600' }),
                                            'Needs Work'
                                        )
                                    )
                                ),
                                React.createElement('div', { className: 'text-right' },
                                    React.createElement('div', { className: 'text-xs text-gray-400' }, 'Target'),
                                    React.createElement('div', { className: 'text-xl font-semibold text-gray-600' }, '80%')
                                )
                            )
                        ),
                        
                        React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg hover-lift stat-card' },
                            React.createElement('div', { className: 'flex items-center justify-between mb-3' },
                                React.createElement('span', { className: 'text-sm font-semibold text-gray-600 uppercase tracking-wide' }, 'Action Items'),
                                React.createElement('div', { className: 'p-2 rounded-lg bg-blue-100' },
                                    React.createElement(ClipboardCheck, { className: 'text-blue-600', size: 20 })
                                )
                            ),
                            React.createElement('div', { className: 'flex items-end justify-between' },
                                React.createElement('div', null,
                                    React.createElement('div', { className: 'text-4xl font-bold text-gray-900' }, `${actionItems.filter(a => a.completed).length}/${actionItems.length}`),
                                    React.createElement('div', { className: 'text-sm text-gray-500 mt-1' }, 'Completed')
                                ),
                                actionItems.length > 0 && 
                                React.createElement('div', { className: 'w-16 h-16' },
                                    React.createElement('svg', { viewBox: '0 0 36 36', className: 'circular-chart' },
                                        React.createElement('path', { className: 'circle-bg', stroke: '#e5e7eb', strokeWidth: '3', fill: 'none',
                                            d: 'M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831' }),
                                        React.createElement('path', { className: 'circle', stroke: '#3b82f6', strokeWidth: '3', strokeLinecap: 'round', fill: 'none',
                                            strokeDasharray: `${(actionItems.filter(a => a.completed).length / actionItems.length) * 100}, 100`,
                                            d: 'M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831' })
                                    )
                                )
                            )
                        ),
                        
                        React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg hover-lift stat-card' },
                            React.createElement('div', { className: 'flex items-center justify-between mb-3' },
                                React.createElement('span', { className: 'text-sm font-semibold text-gray-600 uppercase tracking-wide' }, 'Data Assets'),
                                React.createElement('div', { className: 'p-2 rounded-lg bg-purple-100' },
                                    React.createElement(Database, { className: 'text-purple-600', size: 20 })
                                )
                            ),
                            React.createElement('div', { className: 'flex items-end justify-between' },
                                React.createElement('div', null,
                                    React.createElement('div', { className: 'text-4xl font-bold text-gray-900' }, dataAssets.length),
                                    React.createElement('div', { className: 'text-sm text-gray-500 mt-1' }, 'Mapped Assets')
                                ),
                                React.createElement('div', { className: 'text-right' },
                                    React.createElement('div', { className: 'text-xs font-medium text-purple-600' },
                                        `${dataAssets.filter(d => d.sensitivity === 'Critical' || d.sensitivity === 'High').length} High-Risk`
                                    )
                                )
                            )
                        ),
                        
                        React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg hover-lift stat-card' },
                            React.createElement('div', { className: 'flex items-center justify-between mb-3' },
                                React.createElement('span', { className: 'text-sm font-semibold text-gray-600 uppercase tracking-wide' }, 'Risk Status'),
                                React.createElement('div', { className: `p-2 rounded-lg ${
                                    complianceScore >= 70 ? 'bg-green-100' : 
                                    complianceScore >= 50 ? 'bg-yellow-100' : 'bg-red-100'
                                }` },
                                    React.createElement(AlertTriangle, { className: `${
                                        complianceScore >= 70 ? 'text-green-600' : 
                                        complianceScore >= 50 ? 'text-yellow-600' : 'text-red-600'
                                    }`, size: 20 })
                                )
                            ),
                            React.createElement('div', { className: 'flex items-end justify-between' },
                                React.createElement('div', null,
                                    React.createElement('div', { className: 'text-3xl font-bold text-gray-900' },
                                        complianceScore >= 70 ? 'Low' : complianceScore >= 50 ? 'Medium' : 'High'
                                    ),
                                    React.createElement('div', { className: 'text-sm text-gray-500 mt-1' }, 'Current Level')
                                ),
                                React.createElement('div', { className: 'flex flex-col items-end text-xs text-gray-500' },
                                    React.createElement('div', null, `Vendors: ${vendors.length}`),
                                    React.createElement('div', null, `Docs: ${documents.length}`)
                                )
                            )
                        )
                    ),

                    // Charts and Analytics
                    React.createElement('div', { className: 'grid grid-cols-1 lg:grid-cols-2 gap-6' },
                        React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                            React.createElement('div', { className: 'flex items-center justify-between mb-6' },
                                React.createElement('h3', { className: 'text-lg font-bold text-gray-900' }, 'Compliance Overview'),
                                React.createElement('div', { className: 'flex items-center text-sm text-gray-500' },
                                    React.createElement(Activity, { size: 16, className: 'mr-1' }),
                                    'Real-time'
                                )
                            ),
                            React.createElement('canvas', { ref: complianceChartRef, height: '280' })
                        ),

                        React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                            React.createElement('h3', { className: 'text-lg font-bold text-gray-900 mb-6' }, 'Compliance Breakdown'),
                            React.createElement('div', { className: 'space-y-4' },
                                Object.entries({
                                    'Data Inventory': { score: assessmentData.dataInventory, icon: Database },
                                    'Privacy Policies': { score: assessmentData.policies, icon: FileText },
                                    'Security': { score: assessmentData.security, icon: Lock },
                                    'Consent': { score: assessmentData.consent, icon: CheckCircle },
                                    'Data Rights': { score: assessmentData.rights, icon: Users },
                                    'Breach Response': { score: assessmentData.breach, icon: AlertTriangle },
                                    'Training': { score: assessmentData.training, icon: BookOpen },
                                    'Vendors': { score: assessmentData.vendor, icon: Building2 }
                                }).map(([key, { score, icon: Icon }]) => 
                                    React.createElement('div', { key: key, className: 'group' },
                                        React.createElement('div', { className: 'flex justify-between mb-2' },
                                            React.createElement('div', { className: 'flex items-center' },
                                                React.createElement(Icon, { size: 16, className: 'text-gray-400 mr-2' }),
                                                React.createElement('span', { className: 'text-sm font-medium text-gray-700' }, key)
                                            ),
                                            React.createElement('span', { className: 'text-sm font-bold text-gray-900' }, `${score}%`)
                                        ),
                                        React.createElement('div', { className: 'w-full bg-gray-100 rounded-full h-2.5 overflow-hidden' },
                                            React.createElement('div', 
                                                { 
                                                    className: `progress-bar h-2.5 rounded-full ${
                                                        score >= 80 ? 'bg-gradient-to-r from-green-400 to-green-600' : 
                                                        score >= 60 ? 'bg-gradient-to-r from-blue-400 to-blue-600' :
                                                        score >= 40 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : 
                                                        'bg-gradient-to-r from-red-400 to-red-600'
                                                    }`,
                                                    style: { width: `${score}%` }
                                                }
                                            )
                                        )
                                    )
                                )
                            )
                        )
                    ),

                    // Quick Actions
                    React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                        React.createElement('h3', { className: 'text-lg font-bold text-gray-900 mb-6 flex items-center' },
                            React.createElement(Zap, { className: 'mr-2 text-blue-600', size: 22 }),
                            'Quick Actions'
                        ),
                        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4' },
                            React.createElement('button', 
                                { 
                                    onClick: runComplianceAssessment,
                                    disabled: loading,
                                    className: 'group flex flex-col items-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-xl transition-all duration-300 hover-lift disabled:opacity-50'
                                },
                                React.createElement('div', { className: 'p-3 bg-blue-600 rounded-lg mb-3 group-hover:scale-110 transition-transform' },
                                    React.createElement(BarChart3, { className: 'text-white', size: 24 })
                                ),
                                React.createElement('span', { className: 'font-semibold text-gray-900 text-center' }, 'Run Assessment'),
                                React.createElement('span', { className: 'text-xs text-gray-600 mt-1 text-center' }, 'Full compliance scan')
                            ),
                            
                            React.createElement('button', 
                                { 
                                    onClick: analyzeRisk,
                                    disabled: loading,
                                    className: 'group flex flex-col items-center p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 hover:from-yellow-100 hover:to-yellow-200 rounded-xl transition-all duration-300 hover-lift disabled:opacity-50'
                                },
                                React.createElement('div', { className: 'p-3 bg-yellow-600 rounded-lg mb-3 group-hover:scale-110 transition-transform' },
                                    React.createElement(AlertTriangle, { className: 'text-white', size: 24 })
                                ),
                                React.createElement('span', { className: 'font-semibold text-gray-900 text-center' }, 'Risk Analysis'),
                                React.createElement('span', { className: 'text-xs text-gray-600 mt-1 text-center' }, 'Identify threats')
                            ),
                            
                            React.createElement('button', 
                                { 
                                    onClick: () => generatePolicy('Privacy Policy'),
                                    disabled: loading,
                                    className: 'group flex flex-col items-center p-6 bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 rounded-xl transition-all duration-300 hover-lift disabled:opacity-50'
                                },
                                React.createElement('div', { className: 'p-3 bg-green-600 rounded-lg mb-3 group-hover:scale-110 transition-transform' },
                                    React.createElement(FileText, { className: 'text-white', size: 24 })
                                ),
                                React.createElement('span', { className: 'font-semibold text-gray-900 text-center' }, 'Generate Policy'),
                                React.createElement('span', { className: 'text-xs text-gray-600 mt-1 text-center' }, 'AI-powered docs')
                            ),
                            
                            React.createElement('button', 
                                { 
                                    onClick: exportReport,
                                    className: 'group flex flex-col items-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-xl transition-all duration-300 hover-lift'
                                },
                                React.createElement('div', { className: 'p-3 bg-purple-600 rounded-lg mb-3 group-hover:scale-110 transition-transform' },
                                    React.createElement(Download, { className: 'text-white', size: 24 })
                                ),
                                React.createElement('span', { className: 'font-semibold text-gray-900 text-center' }, 'Export Report'),
                                React.createElement('span', { className: 'text-xs text-gray-600 mt-1 text-center' }, 'Download data')
                            )
                        )
                    ),

                    // Action Items List
                    actionItems.length > 0 && 
                    React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                        React.createElement('div', { className: 'flex items-center justify-between mb-6' },
                            React.createElement('h3', { className: 'text-lg font-bold text-gray-900 flex items-center' },
                                React.createElement(ClipboardCheck, { className: 'mr-2 text-blue-600', size: 22 }),
                                'Priority Action Items'
                            ),
                            React.createElement('span', { className: 'text-sm text-gray-500' },
                                `${actionItems.filter(a => a.completed).length} of ${actionItems.length} completed`
                            )
                        ),
                        React.createElement('div', { className: 'space-y-2 max-h-96 overflow-y-auto custom-scrollbar' },
                            actionItems.slice(0, 10).map(item => 
                                React.createElement('div', 
                                    { 
                                        key: item.id, 
                                        className: 'flex items-center p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors group'
                                    },
                                    React.createElement('input', 
                                        { 
                                            type: 'checkbox',
                                            checked: item.completed,
                                            onChange: (e) => {
                                                setActionItems(prev => prev.map(a => 
                                                    a.id === item.id ? { ...a, completed: e.target.checked, status: e.target.checked ? 'Complete' : 'Not Started' } : a
                                                ));
                                            },
                                            className: 'w-5 h-5 text-blue-600 rounded mr-3'
                                        }
                                    ),
                                    React.createElement('div', { className: 'flex-1' },
                                        React.createElement('div', { className: `font-medium ${item.completed ? 'text-gray-400 line-through' : 'text-gray-900'}` },
                                            item.action
                                        ),
                                        React.createElement('div', { className: 'text-xs text-gray-500 mt-1' },
                                            `${item.area} • ${item.priority} Priority`
                                        )
                                    ),
                                    React.createElement('div', { className: `px-3 py-1 rounded-full text-xs font-medium ${
                                        item.priority === 'Critical' || item.priority === 'High' ? 'bg-red-100 text-red-700' :
                                        item.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                        'bg-green-100 text-green-700'
                                    }` },
                                        item.priority
                                    )
                                )
                            )
                        )
                    ),

                    // AI Response
                    aiResponse && 
                    React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                        React.createElement('div', { className: 'flex items-center justify-between mb-4' },
                            React.createElement('h3', { className: 'text-lg font-bold text-gray-900 flex items-center' },
                                React.createElement(Sparkles, { className: 'mr-2 text-blue-600', size: 22 }),
                                'AI Analysis Results'
                            ),
                            React.createElement('button', 
                                { 
                                    onClick: () => setAiResponse(''),
                                    className: 'text-gray-400 hover:text-gray-600'
                                },
                                React.createElement(X, { size: 20 })
                            )
                        ),
                        React.createElement('div', { className: 'prose max-w-none' },
                            React.createElement('pre', { className: 'whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-6 rounded-lg overflow-auto max-h-[32rem] custom-scrollbar border border-gray-200' },
                                aiResponse
                            )
                        )
                    )
                )
            );
        };

        const Assessment = () => 
            React.createElement('div', { className: 'fade-in' },
                React.createElement('div', { className: 'bg-white p-6 rounded-lg card-shadow mb-6' },
                    React.createElement('h2', { className: 'text-2xl font-bold text-gray-900 mb-4' }, 'POPIA Compliance Assessment'),
                    React.createElement('p', { className: 'text-gray-600 mb-6' },
                        'Comprehensive evaluation of your organization\'s compliance with the Protection of Personal Information Act'
                    ),
                    
                    React.createElement('button', 
                        { 
                            onClick: runComplianceAssessment,
                            disabled: loading,
                            className: 'px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 flex items-center'
                        },
                        loading ? 
                        React.createElement(React.Fragment, null,
                            React.createElement('div', { className: 'spinner mr-2' }),
                            'Analyzing...'
                        ) : 
                        React.createElement(React.Fragment, null,
                            React.createElement(BarChart3, { className: 'mr-2', size: 20 }),
                            'Start Assessment'
                        )
                    )
                ),

                React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-6' },
                    [
                        { name: 'Data Inventory & Mapping', key: 'dataInventory', icon: Database },
                        { name: 'Privacy Policies & Notices', key: 'policies', icon: FileText },
                        { name: 'Security Measures', key: 'security', icon: Lock },
                        { name: 'Consent Management', key: 'consent', icon: CheckCircle },
                        { name: 'Data Subject Rights', key: 'rights', icon: Users },
                        { name: 'Breach Response Plan', key: 'breach', icon: AlertTriangle },
                        { name: 'Employee Training', key: 'training', icon: BookOpen },
                        { name: 'Vendor Management', key: 'vendor', icon: Settings }
                    ].map(({ name, key, icon: Icon }) => 
                        React.createElement('div', { key: key, className: 'bg-white p-6 rounded-lg card-shadow hover-lift' },
                            React.createElement('div', { className: 'flex items-center justify-between mb-4' },
                                React.createElement('h3', { className: 'text-lg font-semibold text-gray-900' }, name),
                                React.createElement(Icon, { className: 'text-blue-600', size: 24 })
                            ),
                            React.createElement('div', { className: 'mb-2' },
                                React.createElement('div', { className: 'flex justify-between text-sm mb-1' },
                                    React.createElement('span', { className: 'text-gray-600' }, 'Compliance'),
                                    React.createElement('span', { className: 'font-semibold text-gray-900' }, `${assessmentData[key]}%`)
                                ),
                                React.createElement('div', { className: 'w-full bg-gray-200 rounded-full h-3' },
                                    React.createElement('div', 
                                        { 
                                            className: `progress-bar h-3 rounded-full ${
                                                assessmentData[key] >= 70 ? 'bg-green-500' : 
                                                assessmentData[key] >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                                            }`,
                                            style: { width: `${assessmentData[key]}%` }
                                        }
                                    )
                                )
                            ),
                            React.createElement('div', { className: 'mt-3' },
                                React.createElement('input', 
                                    { 
                                        type: 'range',
                                        min: '0',
                                        max: '100',
                                        value: assessmentData[key],
                                        onChange: (e) => setAssessmentData({
                                            ...assessmentData,
                                            [key]: parseInt(e.target.value)
                                        }),
                                        className: 'w-full'
                                    }
                                )
                            )
                        )
                    )
                )
            );

        const PolicyGenerator = () => 
            React.createElement('div', { className: 'fade-in' },
                React.createElement('div', { className: 'bg-white p-6 rounded-lg card-shadow mb-6' },
                    React.createElement('h2', { className: 'text-2xl font-bold text-gray-900 mb-4' }, 'AI Policy Generator'),
                    React.createElement('p', { className: 'text-gray-600 mb-6' },
                        'Generate POPIA-compliant policies and documentation instantly using AI'
                    ),
                    
                    React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' },
                        [
                            'Privacy Policy',
                            'Data Processing Agreement',
                            'Consent Form',
                            'Data Breach Response Plan',
                            'Employee Training Manual',
                            'Data Subject Rights Procedure',
                            'Vendor Assessment Template',
                            'Data Protection Impact Assessment',
                            'Records of Processing Activities'
                        ].map(policyType => 
                            React.createElement('button',
                                {
                                    key: policyType,
                                    onClick: () => generatePolicy(policyType),
                                    disabled: loading,
                                    className: 'p-4 bg-gray-50 hover:bg-blue-50 border-2 border-gray-200 hover:border-blue-400 rounded-lg transition-all text-left'
                                },
                                React.createElement(FileText, { className: 'text-blue-600 mb-2', size: 24 }),
                                React.createElement('h3', { className: 'font-semibold text-gray-900' }, policyType)
                            )
                        )
                    )
                ),

                documents.length > 0 && 
                React.createElement('div', { className: 'bg-white p-6 rounded-lg card-shadow' },
                    React.createElement('h3', { className: 'text-xl font-bold text-gray-900 mb-4' }, 'Generated Documents'),
                    React.createElement('div', { className: 'space-y-3' },
                        documents.map(doc => 
                            React.createElement('div', { key: doc.id, className: 'flex items-center justify-between p-4 bg-gray-50 rounded-lg' },
                                React.createElement('div', { className: 'flex items-center' },
                                    React.createElement(FileText, { className: 'text-blue-600 mr-3', size: 20 }),
                                    React.createElement('div', null,
                                        React.createElement('div', { className: 'font-medium text-gray-900' }, doc.name),
                                        React.createElement('div', { className: 'text-xs text-gray-500' }, new Date(doc.date).toLocaleDateString())
                                    )
                                ),
                                React.createElement('button',
                                    {
                                        onClick: () => {
                                            const blob = new Blob([doc.content], { type: 'text/plain' });
                                            const url = URL.createObjectURL(blob);
                                            const a = document.createElement('a');
                                            a.href = url;
                                            a.download = `${doc.name}.txt`;
                                            a.click();
                                        }},
                                    className: 'px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors'
                                ),
                                'Download'
                            )
                        )
                    )
                )
            );

        const AIConsultant = () => 
            React.createElement('div', { className: 'fade-in' },
                React.createElement('div', { className: 'bg-white p-6 rounded-lg card-shadow mb-6' },
                    React.createElement('h2', { className: 'text-2xl font-bold text-gray-900 mb-2 flex items-center' },
                        React.createElement(Brain, { className: 'mr-3 text-blue-600', size: 28 }),
                        'AI Compliance Consultant'
                    ),
                    React.createElement('p', { className: 'text-gray-600 mb-6' },
                        'Ask questions about POPIA compliance and get expert AI-powered guidance'
                    )
                ),

                React.createElement('div', { className: 'grid grid-cols-1 lg:grid-cols-3 gap-6' },
                    React.createElement('div', { className: 'lg:col-span-2' },
                        React.createElement('div', { className: 'bg-white rounded-lg card-shadow h-[600px] flex flex-col' },
                            React.createElement('div', { className: 'flex-1 overflow-y-auto p-6 space-y-4' },
                                chatHistory.length === 0 ? 
                                React.createElement('div', { className: 'text-center text-gray-500 mt-20' },
                                    React.createElement(MessageSquare, { className: 'mx-auto mb-4 text-gray-400', size: 48 }),
                                    React.createElement('p', null, 'Ask any POPIA compliance question to get started')
                                ) : 
                                chatHistory.map((msg, idx) => 
                                    React.createElement('div', 
                                        { 
                                            key: idx, 
                                            className: `flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`
                                        },
                                        React.createElement('div', 
                                            { 
                                                className: `max-w-[80%] p-4 rounded-lg ${
                                                    msg.role === 'user' 
                                                        ? 'bg-blue-600 text-white' 
                                                        : 'bg-gray-100 text-gray-900'
                                                }`
                                            },
                                            React.createElement('div', { className: 'text-sm whitespace-pre-wrap' }, msg.content)
                                        )
                                    )
                                ),
                                loading && 
                                React.createElement('div', { className: 'flex justify-start' },
                                    React.createElement('div', { className: 'bg-gray-100 p-4 rounded-lg' },
                                        React.createElement('div', { className: 'spinner' })
                                    )
                                )
                            ),
                            
                            React.createElement('div', { className: 'border-t p-4' },
                                React.createElement('div', { className: 'flex gap-2' },
                                    React.createElement('input',
                                        {
                                            type: 'text',
                                            value: userInput,
                                            onChange: (e) => setUserInput(e.target.value),
                                            onKeyPress: (e) => e.key === 'Enter' && chatWithAI(),
                                            placeholder: 'Ask about POPIA compliance...',
                                            className: 'flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                                        }
                                    ),
                                    React.createElement('button',
                                        {
                                            onClick: chatWithAI,
                                            disabled: loading || !userInput.trim(),
                                            className: 'px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400'
                                        },
                                        'Send'
                                    )
                                )
                            )
                        )
                    ),

                    React.createElement('div', { className: 'space-y-4' },
                        React.createElement('div', { className: 'bg-white p-6 rounded-lg card-shadow' },
                            React.createElement('h3', { className: 'font-semibold text-gray-900 mb-4' }, 'Quick Questions'),
                            React.createElement('div', { className: 'space-y-2' },
                                [
                                    'What are the 8 conditions for lawful processing?',
                                    'How do I handle a data breach?',
                                    'What are data subject rights under POPIA?',
                                    'Do I need a Data Protection Officer?',
                                    'What are the penalties for non-compliance?'
                                ].map(question => 
                                    React.createElement('button',
                                        {
                                            key: question,
                                            onClick: () => {
                                                setUserInput(question);
                                                setTimeout(() => chatWithAI(), 100);
                                            },
                                            className: 'w-full text-left p-3 text-sm bg-gray-50 hover:bg-blue-50 rounded-lg transition-colors'
                                        },
                                        question
                                    )
                                )
                            )
                        ),

                        React.createElement('div', { className: 'bg-blue-50 p-6 rounded-lg' },
                            React.createElement('h3', { className: 'font-semibold text-gray-900 mb-2' }, 'AI-Powered Features'),
                            React.createElement('ul', { className: 'text-sm text-gray-700 space-y-2' },
                                React.createElement('li', { className: 'flex items-start' },
                                    React.createElement(CheckCircle, { className: 'text-green-600 mr-2 flex-shrink-0 mt-0.5', size: 16 }),
                                    'Real-time compliance guidance'
                                ),
                                React.createElement('li', { className: 'flex items-start' },
                                    React.createElement(CheckCircle, { className: 'text-green-600 mr-2 flex-shrink-0 mt-0.5', size: 16 }),
                                    'Context-aware recommendations'
                                ),
                                React.createElement('li', { className: 'flex items-start' },
                                    React.createElement(CheckCircle, { className: 'text-green-600 mr-2 flex-shrink-0 mt-0.5', size: 16 }),
                                    'Legal reference support'
                                )
                            )
                        )
                    )
                )
            );

        const LegalSafeguards = () => 
            React.createElement('div', { className: 'fade-in' },
                React.createElement('div', { className: 'bg-white p-6 rounded-lg card-shadow mb-6' },
                    React.createElement('h2', { className: 'text-2xl font-bold text-gray-900 mb-4' }, 'Legal Safeguards Framework'),
                    React.createElement('p', { className: 'text-gray-600 mb-6' },
                        'Implement and monitor the legal safeguards required by POPIA to ensure personal information is processed lawfully'
                    ),
                    
                    React.createElement('div', { className: 'grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8' },
                        React.createElement('div', { className: 'bg-blue-50 p-6 rounded-lg border border-blue-200' },
                            React.createElement('h3', { className: 'font-bold text-lg text-blue-800 mb-2' }, 'Safeguard Categories'),
                            React.createElement('p', { className: 'text-blue-700 text-sm mb-4' }, 'POPIA requires both technical and organizational measures to protect personal information'),
                            React.createElement('ul', { className: 'space-y-2 text-sm text-blue-900' },
                                React.createElement('li', { className: 'flex items-start' },
                                    React.createElement('div', { className: 'w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2' }),
                                    React.createElement('span', null, 'Technical safeguards (encryption, access controls)')
                                ),
                                React.createElement('li', { className: 'flex items-start' },
                                    React.createElement('div', { className: 'w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2' }),
                                    React.createElement('span', null, 'Organizational safeguards (policies, training)')
                                ),
                                React.createElement('li', { className: 'flex items-start' },
                                    React.createElement('div', { className: 'w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2' }),
                                    React.createElement('span', null, 'Contractual safeguards (vendor agreements)')
                                ),
                                React.createElement('li', { className: 'flex items-start' },
                                    React.createElement('div', { className: 'w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2' }),
                                    React.createElement('span', null, 'Physical safeguards (security systems, locks)')
                                )
                            )
                        ),
                        
                        React.createElement('div', { className: 'bg-purple-50 p-6 rounded-lg border border-purple-200' },
                            React.createElement('h3', { className: 'font-bold text-lg text-purple-800 mb-2' }, 'Implementation Status'),
                            React.createElement('div', { className: 'space-y-4' },
                                React.createElement('div', null,
                                    React.createElement('div', { className: 'flex justify-between text-sm mb-1' },
                                        React.createElement('span', { className: 'text-purple-700' }, 'Technical Measures'),
                                        React.createElement('span', { className: 'font-medium text-purple-900' }, '75%')
                                    ),
                                    React.createElement('div', { className: 'w-full bg-purple-200 rounded-full h-2' },
                                        React.createElement('div', { className: 'bg-purple-600 h-2 rounded-full', style: { width: '75%' } })
                                    )
                                ),
                                React.createElement('div', null,
                                    React.createElement('div', { className: 'flex justify-between text-sm mb-1' },
                                        React.createElement('span', { className: 'text-purple-700' }, 'Organizational Measures'),
                                        React.createElement('span', { className: 'font-medium text-purple-900' }, '60%')
                                    ),
                                    React.createElement('div', { className: 'w-full bg-purple-200 rounded-full h-2' },
                                        React.createElement('div', { className: 'bg-purple-600 h-2 rounded-full', style: { width: '60%' } })
                                    )
                                ),
                                React.createElement('div', null,
                                    React.createElement('div', { className: 'flex justify-between text-sm mb-1' },
                                        React.createElement('span', { className: 'text-purple-700' }, 'Contractual Safeguards'),
                                        React.createElement('span', { className: 'font-medium text-purple-900' }, '45%')
                                    ),
                                    React.createElement('div', { className: 'w-full bg-purple-200 rounded-full h-2' },
                                        React.createElement('div', { className: 'bg-purple-600 h-2 rounded-full', style: { width: '45%' } })
                                    )
                                )
                            )
                        ),
                        
                        React.createElement('div', { className: 'bg-green-50 p-6 rounded-lg border border-green-200' },
                            React.createElement('h3', { className: 'font-bold text-lg text-green-800 mb-2' }, 'Quick Actions'),
                            React.createElement('div', { className: 'space-y-3' },
                                React.createElement('button', 
                                    { 
                                        onClick: () => addNotification('info', 'Generating security policy checklist...'),
                                        className: 'w-full text-left p-3 bg-white rounded-lg border border-green-300 hover:bg-green-100 transition-colors text-sm'
                                    },
                                    'Generate Security Policy Checklist'
                                ),
                                React.createElement('button', 
                                    { 
                                        onClick: () => analyzeSafeguards(),
                                        disabled: loading,
                                        className: 'w-full text-left p-3 bg-white rounded-lg border border-green-300 hover:bg-green-100 transition-colors text-sm disabled:opacity-50'
                                    },
                                    loading ? 
                                    React.createElement('div', { className: 'flex items-center' },
                                        React.createElement('div', { className: 'spinner mr-2' }),
                                        'Analyzing Safeguards...'
                                    ) : 
                                    'Analyze Legal Safeguards'
                                ),
                                React.createElement('button', 
                                    { 
                                        onClick: () => addNotification('info', 'Reviewing vendor agreements...'),
                                        className: 'w-full text-left p-3 bg-white rounded-lg border border-green-300 hover:bg-green-100 transition-colors text-sm'
                                    },
                                    'Review Vendor Agreements'
                                )
                            )
                        )
                    ),
                    
                    React.createElement('div', { className: 'bg-white border border-gray-200 rounded-lg mb-8' },
                        React.createElement('div', { className: 'border-b border-gray-200 p-4' },
                            React.createElement('h3', { className: 'font-bold text-gray-900' }, 'Safeguard Implementation Checklist')
                        ),
                        React.createElement('div', { className: 'divide-y divide-gray-100' },
                            [
                                { id: 1, task: 'Implement access controls for personal information systems', category: 'Technical', priority: 'High', status: 'Complete' },
                                { id: 2, task: 'Encrypt personal information in transit and at rest', category: 'Technical', priority: 'High', status: 'In Progress' },
                                { id: 3, task: 'Establish data retention and deletion policies', category: 'Organizational', priority: 'High', status: 'Not Started' },
                                { id: 4, task: 'Conduct regular security awareness training', category: 'Organizational', priority: 'Medium', status: 'Complete' },
                                { id: 5, task: 'Review and update vendor agreements with POPIA clauses', category: 'Contractual', priority: 'High', status: 'Not Started' },
                                { id: 6, task: 'Implement physical security measures for data storage areas', category: 'Physical', priority: 'Medium', status: 'In Progress' },
                                { id: 7, task: 'Establish incident response and breach notification procedures', category: 'Organizational', priority: 'High', status: 'Complete' },
                                { id: 8, task: 'Conduct Privacy Impact Assessments (PIAs) for high-risk processing', category: 'Organizational', priority: 'Medium', status: 'Not Started' }
                            ].map(item => 
                                React.createElement('div', { key: item.id, className: 'p-4 flex items-start' },
                                    React.createElement('input', 
                                        { 
                                            type: 'checkbox', 
                                            className: 'mt-1 h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500',
                                            defaultChecked: item.status === 'Complete'
                                        }
                                    ),
                                    React.createElement('div', { className: 'ml-3 flex-1' },
                                        React.createElement('div', { className: 'flex items-center' },
                                            React.createElement('span', { className: `font-medium ${
                                                item.status === 'Complete' ? 'text-gray-500 line-through' : 'text-gray-900'
                                            }` },
                                                item.task
                                            ),
                                            React.createElement('span', { className: `ml-2 px-2 py-1 text-xs rounded-full ${
                                                item.category === 'Technical' ? 'bg-blue-100 text-blue-800' :
                                                item.category === 'Organizational' ? 'bg-green-100 text-green-800' :
                                                item.category === 'Contractual' ? 'bg-purple-100 text-purple-800' :
                                                'bg-yellow-100 text-yellow-800'
                                            }` },
                                                item.category
                                            ),
                                            React.createElement('span', { className: `ml-2 px-2 py-1 text-xs rounded-full ${
                                                item.priority === 'High' ? 'bg-red-100 text-red-800' :
                                                item.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-green-100 text-green-800'
                                            }` },
                                                `${item.priority} Priority`
                                            )
                                        ),
                                        React.createElement('div', { className: 'mt-1 flex items-center' },
                                            React.createElement('span', { className: `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                item.status === 'Complete' ? 'bg-green-100 text-green-800' :
                                                item.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                                                'bg-gray-100 text-gray-800'
                                            }` },
                                                item.status
                                            )
                                        )
                                    )
                                )
                            )
                        )
                    ),
                    
                    React.createElement('div', { className: 'bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white' },
                        React.createElement('div', { className: 'flex items-start' },
                            React.createElement('div', { className: 'flex-1' },
                                React.createElement('h3', { className: 'text-xl font-bold mb-2' }, 'Need help implementing safeguards?'),
                                React.createElement('p', { className: 'mb-4 opacity-90' }, 'Our AI Consultant can help you develop a comprehensive safeguards implementation plan tailored to your organization.'),
                                React.createElement('button', 
                                    { 
                                        onClick: () => {
                                            setActiveTab('ai');
                                            setTimeout(() => {
                                                setUserInput('Help me create a legal safeguards implementation plan for my organization based on our current compliance score of ' + complianceScore + '%');
                                                setTimeout(() => chatWithAI(), 500);
                                            }, 100);
                                        },
                                        className: 'px-4 py-2 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors'
                                    },
                                    'Ask AI Consultant'
                                )
                            ),
                            React.createElement('div', { className: 'bg-white bg-opacity-20 rounded-full p-3' },
                                React.createElement(Shield, { size: 32 })
                            )
                        )
                    )
                )
            );

        const Reports = () => 
            React.createElement('div', { className: 'fade-in' },
                React.createElement('div', { className: 'bg-white p-6 rounded-lg card-shadow mb-6' },
                    React.createElement('h2', { className: 'text-2xl font-bold text-gray-900 mb-4' }, 'Compliance Reports & Analytics'),
                    React.createElement('p', { className: 'text-gray-600 mb-6' },
                        'Comprehensive reporting and insights for stakeholders'
                    ),
                    
                    React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4' },
                        React.createElement('button',
                            {
                                onClick: exportReport,
                                className: 'p-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center'
                            },
                            React.createElement(Download, { className: 'mr-2', size: 20 }),
                            'Export Full Report'
                        ),
                        
                        React.createElement('button',
                            {
                                onClick: analyzeRisk,
                                disabled: loading,
                                className: 'p-4 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center justify-center disabled:bg-gray-400'
                            },
                            React.createElement(AlertTriangle, { className: 'mr-2', size: 20 }),
                            'Risk Analysis'
                        ),
                        
                        React.createElement('button',
                            {
                                onClick: runComplianceAssessment,
                                disabled: loading,
                                className: 'p-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center disabled:bg-gray-400'
                            },
                            React.createElement(TrendingUp, { className: 'mr-2', size: 20 }),
                            'Trend Analysis'
                        )
                    )
                ),

                React.createElement('div', { className: 'grid grid-cols-1 lg:grid-cols-2 gap-6' },
                    React.createElement('div', { className: 'bg-white p-6 rounded-lg card-shadow' },
                        React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 mb-4' }, 'Compliance Timeline'),
                        React.createElement('div', { className: 'space-y-4' },
                            [
                                { date: 'Today', event: 'Initial Assessment', status: 'complete' },
                                { date: '1 Week', event: 'Policy Documentation', status: 'in-progress' },
                                { date: '2 Weeks', event: 'Security Implementation', status: 'pending' },
                                { date: '1 Month', event: 'Employee Training', status: 'pending' },
                                { date: '6 Weeks', event: 'Final Audit', status: 'pending' }
                            ].map((item, idx) => 
                                React.createElement('div', { key: idx, className: 'flex items-center' },
                                    React.createElement('div', { className: `w-3 h-3 rounded-full mr-4 ${
                                        item.status === 'complete' ? 'bg-green-500' :
                                        item.status === 'in-progress' ? 'bg-yellow-500' : 'bg-gray-300'
                                    }` }),
                                    React.createElement('div', { className: 'flex-1' },
                                        React.createElement('div', { className: 'font-medium text-gray-900' }, item.event),
                                        React.createElement('div', { className: 'text-xs text-gray-500' }, item.date)
                                    )
                                )
                            )
                        )
                    ),

                    React.createElement('div', { className: 'bg-white p-6 rounded-lg card-shadow' },
                        React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 mb-4' }, 'Key Metrics'),
                        React.createElement('div', { className: 'space-y-4' },
                            React.createElement('div', { className: 'flex justify-between items-center p-3 bg-gray-50 rounded' },
                                React.createElement('span', { className: 'text-gray-700' }, 'Overall Compliance'),
                                React.createElement('span', { className: 'font-bold text-gray-900' }, `${complianceScore}%`)
                            ),
                            React.createElement('div', { className: 'flex justify-between items-center p-3 bg-gray-50 rounded' },
                                React.createElement('span', { className: 'text-gray-700' }, 'Policies Generated'),
                                React.createElement('span', { className: 'font-bold text-gray-900' }, documents.length)
                            ),
                            React.createElement('div', { className: 'flex justify-between items-center p-3 bg-gray-50 rounded' },
                                React.createElement('span', { className: 'text-gray-700' }, 'AI Consultations'),
                                React.createElement('span', { className: 'font-bold text-gray-900' }, chatHistory.length)
                            ),
                            React.createElement('div', { className: 'flex justify-between items-center p-3 bg-gray-50 rounded' },
                                React.createElement('span', { className: 'text-gray-700' }, 'Risk Level'),
                                React.createElement('span', { className: `font-bold ${
                                    complianceScore >= 70 ? 'text-green-600' :
                                    complianceScore >= 50 ? 'text-yellow-600' : 'text-red-600'
                                }` },
                                    complianceScore >= 70 ? 'Low' : complianceScore >= 50 ? 'Medium' : 'High'
                                )
                            )
                        )
                    )
                ),

                aiResponse && 
                React.createElement('div', { className: 'bg-white p-6 rounded-lg card-shadow mt-6' },
                    React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 mb-4' }, 'Latest Analysis'),
                    React.createElement('pre', { className: 'whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded-lg overflow-auto max-h-96' },
                        aiResponse
                    )
                )
            );

        // NEW COMPONENTS

        const DataMapping = () => 
            React.createElement('div', { className: 'fade-in space-y-6' },
                React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                    React.createElement('div', { className: 'flex items-center justify-between mb-6' },
                        React.createElement('div', null,
                            React.createElement('h2', { className: 'text-2xl font-bold text-gray-900 flex items-center' },
                                React.createElement(MapPin, { className: 'mr-3 text-blue-600', size: 28 }),
                                'Data Asset Inventory'
                            ),
                            React.createElement('p', { className: 'text-gray-600 mt-2' },
                                'Comprehensive mapping of all personal information processing activities'
                            )
                        ),
                        React.createElement('button', 
                            { 
                                onClick: () => {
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
                                },
                                className: 'px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center'
                            },
                            React.createElement(Plus, { className: 'mr-2', size: 20 }),
                            'Add Asset'
                        )
                    ),

                    React.createElement('div', { className: 'grid grid-cols-1 gap-4' },
                        dataAssets.map(asset => 
                            React.createElement('div', { key: asset.id, className: 'bg-gradient-to-r from-gray-50 to-white p-6 rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-all hover-lift' },
                                React.createElement('div', { className: 'flex items-start justify-between mb-4' },
                                    React.createElement('div', { className: 'flex-1' },
                                        React.createElement('div', { className: 'flex items-center mb-2' },
                                            React.createElement(Database, { className: 'text-blue-600 mr-3', size: 24 }),
                                            React.createElement('h3', { className: 'text-lg font-bold text-gray-900' }, asset.name),
                                            React.createElement('span', { className: `ml-3 px-3 py-1 rounded-full text-xs font-semibold ${
                                                asset.sensitivity === 'Critical' ? 'bg-red-100 text-red-700' :
                                                asset.sensitivity === 'High' ? 'bg-orange-100 text-orange-700' :
                                                asset.sensitivity === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-green-100 text-green-700'
                                            }` },
                                                `DPIA: ${asset.dpiaStatus || 'Not Required'}`
                                            )
                                        ),
                                        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4 mt-4' },
                                            React.createElement('div', null,
                                                React.createElement('div', { className: 'text-xs text-gray-500 uppercase mb-1' }, 'Type'),
                                                React.createElement('div', { className: 'font-medium text-gray-900' }, asset.type)
                                            ),
                                            React.createElement('div', null,
                                                React.createElement('div', { className: 'text-xs text-gray-500 uppercase mb-1' }, 'Records'),
                                                React.createElement('div', { className: 'font-medium text-gray-900' }, asset.records.toLocaleString())
                                            ),
                                            React.createElement('div', null,
                                                React.createElement('div', { className: 'text-xs text-gray-500 uppercase mb-1' }, 'Purpose'),
                                                React.createElement('div', { className: 'font-medium text-gray-900' }, asset.purpose)
                                            ),
                                            React.createElement('div', null,
                                                React.createElement('div', { className: 'text-xs text-gray-500 uppercase mb-1' }, 'Retention'),
                                                React.createElement('div', { className: 'font-medium text-gray-900' }, asset.retention)
                                            ),
                                            React.createElement('div', null,
                                                React.createElement('div', { className: 'text-xs text-gray-500 uppercase mb-1' }, 'Risk Level'),
                                                React.createElement('div', { className: 'font-medium text-gray-900' }, asset.riskLevel)
                                            ),
                                            React.createElement('div', null,
                                                React.createElement('div', { className: 'text-xs text-gray-500 uppercase mb-1' }, 'Mitigation Steps'),
                                                React.createElement('div', { className: 'font-medium text-gray-900' }, asset.mitigationSteps)
                                            )
                                        )
                                    ),
                                    React.createElement('div', { className: 'flex space-x-2 ml-4' },
                                        React.createElement('button', 
                                            { 
                                                onClick: () => analyzeDataAsset(asset),
                                                disabled: loading,
                                                className: 'p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors',
                                                title: 'Analyze Asset'
                                            },
                                            React.createElement(Eye, { size: 20 })
                                        ),
                                        React.createElement('button', 
                                            { 
                                                onClick: () => setDataAssets(dataAssets.filter(a => a.id !== asset.id)),
                                                className: 'p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors',
                                                title: 'Delete Asset'
                                            },
                                            React.createElement(Trash2, { size: 20 })
                                        )
                                    )
                                )
                            )
                        )
                    )
                ),

                React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-6' },
                    React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                        React.createElement('h3', { className: 'font-semibold text-gray-900 mb-4 flex items-center' },
                            React.createElement(Layers, { className: 'mr-2 text-blue-600', size: 20 }),
                            'By Sensitivity'
                        ),
                        React.createElement('div', { className: 'space-y-3' },
                            ['Critical', 'High', 'Medium', 'Low'].map(level => 
                                React.createElement('div', { key: level, className: 'flex justify-between items-center' },
                                    React.createElement('span', { className: 'text-sm text-gray-700' }, level),
                                    React.createElement('span', { className: 'font-bold text-gray-900' },
                                        dataAssets.filter(a => a.sensitivity === level).length
                                    )
                                )
                            )
                        )
                    ),

                    React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                        React.createElement('h3', { className: 'font-semibold text-gray-900 mb-4 flex items-center' },
                            React.createElement(Database, { className: 'mr-2 text-green-600', size: 20 }),
                            'Total Records'
                        ),
                        React.createElement('div', { className: 'text-4xl font-bold text-gray-900' },
                            dataAssets.reduce((sum, a) => sum + a.records, 0).toLocaleString()
                        ),
                        React.createElement('div', { className: 'text-sm text-gray-500 mt-2' }, 'Personal information records')
                    ),

                    React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                        React.createElement('h3', { className: 'font-semibold text-gray-900 mb-4 flex items-center' },
                            React.createElement(AlertTriangle, { className: 'mr-2 text-yellow-600', size: 20 }),
                            'High-Risk Assets'
                        ),
                        React.createElement('div', { className: 'text-4xl font-bold text-gray-900' },
                            dataAssets.filter(a => a.sensitivity === 'Critical' || a.sensitivity === 'High').length
                        ),
                        React.createElement('div', { className: 'text-sm text-gray-500 mt-2' }, 'Requiring special attention')
                    )
                )
            );

        const VendorManagement = () => 
            React.createElement('div', { className: 'fade-in space-y-6' },
                React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                    React.createElement('div', { className: 'flex items-center justify-between mb-6' },
                        React.createElement('div', null,
                            React.createElement('h2', { className: 'text-2xl font-bold text-gray-900 flex items-center' },
                                React.createElement(Building2, { className: 'mr-3 text-blue-600', size: 28 }),
                                'Third-Party Vendor Management'
                            ),
                            React.createElement('p', { className: 'text-gray-600 mt-2' },
                                'Track and assess operators processing personal information on your behalf (Section 21)'
                            )
                        ),
                        React.createElement('button', 
                            { 
                                onClick: () => {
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
                                },
                                className: 'px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center'
                            },
                            React.createElement(Plus, { className: 'mr-2', size: 20 }),
                            'Add Vendor'
                        )
                    ),

                    React.createElement('div', { className: 'grid grid-cols-1 gap-4' },
                        vendors.map(vendor => 
                            React.createElement('div', { key: vendor.id, className: 'bg-gradient-to-r from-gray-50 to-white p-6 rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-all hover-lift' },
                                React.createElement('div', { className: 'flex items-start justify-between' },
                                    React.createElement('div', { className: 'flex-1' },
                                        React.createElement('div', { className: 'flex items-center mb-3' },
                                            React.createElement(Building2, { className: 'text-blue-600 mr-3', size: 24 }),
                                            React.createElement('h3', { className: 'text-lg font-bold text-gray-900' }, vendor.name),
                                            React.createElement('span', { className: `ml-3 px-3 py-1 rounded-full text-xs font-semibold ${
                                                vendor.risk === 'Low' ? 'bg-green-100 text-green-700' :
                                                vendor.risk === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-red-100 text-red-700'
                                            }` },
                                                `${vendor.risk} Risk`
                                            ),
                                            React.createElement('span', { className: `ml-2 px-3 py-1 rounded-full text-xs font-semibold ${
                                                vendor.dpiaStatus === 'Complete' ? 'bg-green-100 text-green-700' :
                                                vendor.dpiaStatus === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                                                'bg-gray-100 text-gray-700'
                                            }` },
                                                `DPIA: ${vendor.dpiaStatus}`
                                            )
                                        ),
                                        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4' },
                                            React.createElement('div', null,
                                                React.createElement('div', { className: 'text-xs text-gray-500 uppercase mb-1' }, 'Service'),
                                                React.createElement('div', { className: 'font-medium text-gray-900' }, vendor.service)
                                            ),
                                            React.createElement('div', null,
                                                React.createElement('div', { className: 'text-xs text-gray-500 uppercase mb-1' }, 'Last Audit'),
                                                React.createElement('div', { className: 'font-medium text-gray-900' },
                                                    vendor.lastAudit || 'Not Audited'
                                                )
                                            ),
                                            React.createElement('div', null,
                                                React.createElement('div', { className: 'text-xs text-gray-500 uppercase mb-1' }, 'Contract End'),
                                                React.createElement('div', { className: 'font-medium text-gray-900' }, vendor.contractEnd)
                                            )
                                        )
                                    ),
                                    React.createElement('div', { className: 'flex space-x-2' },
                                        React.createElement('button', 
                                            { 
                                                onClick: () => assessVendor(vendor),
                                                disabled: loading,
                                                className: 'p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors',
                                                title: 'Assess Vendor'
                                            },
                                            React.createElement(Eye, { size: 20 })
                                        ),
                                        React.createElement('button', 
                                            { 
                                                onClick: () => setVendors(vendors.filter(v => v.id !== vendor.id)),
                                                className: 'p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors',
                                                title: 'Delete Vendor'
                                            },
                                            React.createElement(Trash2, { size: 20 })
                                        )
                                    )
                                )
                            )
                        )
                    )
                ),

                React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-6' },
                    React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                        React.createElement('h3', { className: 'font-semibold text-gray-900 mb-4 flex items-center' },
                            React.createElement(Building2, { className: 'mr-2 text-blue-600', size: 20 }),
                            'By Risk Level'
                        ),
                        React.createElement('div', { className: 'space-y-3' },
                            ['Low', 'Medium', 'High'].map(level => 
                                React.createElement('div', { key: level, className: 'flex justify-between items-center' },
                                    React.createElement('span', { className: 'text-sm text-gray-700' }, `${level} Risk`),
                                    React.createElement('span', { className: 'font-bold text-gray-900' },
                                        vendors.filter(v => v.risk === level).length
                                    )
                                )
                            )
                        )
                    ),

                    React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                        React.createElement('h3', { className: 'font-semibold text-gray-900 mb-4 flex items-center' },
                            React.createElement(FileCheck, { className: 'mr-2 text-green-600', size: 20 }),
                            'DPIA Status'
                        ),
                        React.createElement('div', { className: 'space-y-3' },
                            ['Complete', 'In Progress', 'Pending'].map(status => 
                                React.createElement('div', { key: status, className: 'flex justify-between items-center' },
                                    React.createElement('span', { className: 'text-sm text-gray-700' }, status),
                                    React.createElement('span', { className: 'font-bold text-gray-900' },
                                        vendors.filter(v => v.dpiaStatus === status).length
                                    )
                                )
                            )
                        )
                    ),

                    React.createElement('div', { className: 'bg-white p-6 rounded-xl card-shadow-lg' },
                        React.createElement('h3', { className: 'font-semibold text-gray-900 mb-4 flex items-center' },
                            React.createElement(Calendar, { className: 'mr-2 text-purple-600', size: 20 }),
                            'Contracts Expiring'
                        ),
                        React.createElement('div', { className: 'text-4xl font-bold text-gray-900' },
                            vendors.filter(v => {
                                const contractEnd = new Date(v.contractEnd);
                                const threeMonthsFromNow = new Date();
                                threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
                                return contractEnd < threeMonthsFromNow;
                            }).length
                        ),
                        React.createElement('div', { className: 'text-sm text-gray-500 mt-2' }, 'Within 3 months')
                    )
                )
            );

        const renderActiveTab = () => {
            switch (activeTab) {
                case 'dashboard': return React.createElement(Dashboard, null);
                case 'assessment': return React.createElement(Assessment, null);
                case 'policies': return React.createElement(PolicyGenerator, null);
                case 'ai': return React.createElement(AIConsultant, null);
                case 'safeguards': return React.createElement(LegalSafeguards, null);
                case 'reports': return React.createElement(Reports, null);
                case 'data': return React.createElement(DataMapping, null);
                case 'vendors': return React.createElement(VendorManagement, null);
                default: return React.createElement(Dashboard, null);
            }
        };

        return (
            React.createElement('div', { className: 'min-h-screen bg-gradient-to-br from-gray-50 to-blue-50' },
                // Header
                React.createElement('header', { className: 'bg-white shadow-sm border-b border-gray-200' },
                    React.createElement('div', { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8' },
                        React.createElement('div', { className: 'flex justify-between items-center h-16' },
                            React.createElement('div', { className: 'flex items-center' },
                                React.createElement('div', { className: 'flex-shrink-0 flex items-center' },
                                    React.createElement(Shield, { className: 'h-8 w-8 text-blue-600' }),
                                    React.createElement('span', { className: 'ml-2 text-xl font-bold text-gray-900' }, 'POPIA',
                                        React.createElement('span', { className: 'text-blue-600' }, 'Comply')
                                    )
                                ),
                                React.createElement('nav', { className: 'ml-10 flex space-x-8' },
                                    [
                                        { id: 'dashboard', name: 'Dashboard', icon: BarChart3 },
                                        { id: 'assessment', name: 'Assessment', icon: ClipboardCheck },
                                        { id: 'policies', name: 'Policies', icon: FileText },
                                        { id: 'ai', name: 'AI Consultant', icon: Brain },
                                        { id: 'safeguards', name: 'Safeguards', icon: Lock },
                                        { id: 'reports', name: 'Reports', icon: FileCheck },
                                        { id: 'data', name: 'Data Mapping', icon: Database },
                                        { id: 'vendors', name: 'Vendors', icon: Building2 }
                                    ].map((tab) => {
                                        const Icon = tab.icon;
                                        return (
                                            React.createElement('button',
                                                {
                                                    key: tab.id,
                                                    onClick: () => setActiveTab(tab.id),
                                                    className: `${
                                                        activeTab === tab.id
                                                            ? 'border-blue-500 text-gray-900'
                                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                                    } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium`
                                                },
                                                React.createElement(Icon, { className: 'mr-2', size: 18 }),
                                                tab.name
                                            )
                                        );
                                    })
                                )
                            ),
                            React.createElement('div', { className: 'flex items-center' },
                                React.createElement('div', { className: 'ml-4 relative' },
                                    React.createElement('button',
                                        {
                                            onClick: () => setShowNotifications(!showNotifications),
                                            className: 'p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none'
                                        },
                                        React.createElement(Bell, { className: 'h-6 w-6' }),
                                        notifications.length > 0 && 
                                        React.createElement('span', { className: 'absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-400 pulse-dot' })
                                    ),
                                    showNotifications && 
                                    React.createElement('div', { className: 'origin-top-right absolute right-0 mt-2 w-80 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50' },
                                        React.createElement('div', { className: 'p-4' },
                                            React.createElement('div', { className: 'flex items-center justify-between' },
                                                React.createElement('h3', { className: 'text-lg font-medium text-gray-900' }, 'Notifications'),
                                                React.createElement('button', 
                                                    { 
                                                        onClick: () => setNotifications([]),
                                                        className: 'text-sm text-gray-500 hover:text-gray-700'
                                                    },
                                                    'Clear All'
                                                )
                                            ),
                                            React.createElement('div', { className: 'mt-4 space-y-3 max-h-96 overflow-y-auto' },
                                                notifications.map(notification => 
                                                    React.createElement('div', { key: notification.id, className: `p-3 rounded-lg ${
                                                        notification.type === 'error' ? 'bg-red-50' :
                                                        notification.type === 'success' ? 'bg-green-50' :
                                                        notification.type === 'warning' ? 'bg-yellow-50' : 'bg-blue-50'
                                                    }` },
                                                        React.createElement('div', { className: 'flex items-start' },
                                                            notification.type === 'error' ? 
                                                            React.createElement(X, { className: 'flex-shrink-0 h-5 w-5 text-red-400 mt-0.5' }) :
                                                            notification.type === 'success' ? 
                                                            React.createElement(Check, { className: 'flex-shrink-0 h-5 w-5 text-green-400 mt-0.5' }) :
                                                            notification.type === 'warning' ? 
                                                            React.createElement(AlertTriangle, { className: 'flex-shrink-0 h-5 w-5 text-yellow-400 mt-0.5' }) :
                                                            React.createElement(Info, { className: 'flex-shrink-0 h-5 w-5 text-blue-400 mt-0.5' }),
                                                            React.createElement('div', { className: 'ml-3' },
                                                                React.createElement('p', { className: `text-sm font-medium ${
                                                                    notification.type === 'error' ? 'text-red-800' :
                                                                    notification.type === 'success' ? 'text-green-800' :
                                                                    notification.type === 'warning' ? 'text-yellow-800' : 'text-blue-800'
                                                                }` },
                                                                    notification.message
                                                                ),
                                                                React.createElement('p', { className: 'mt-1 text-xs text-gray-500' },
                                                                    new Date(notification.time).toLocaleTimeString()
                                                                )
                                                            )
                                                        )
                                                    )
                                                ),
                                                notifications.length === 0 && 
                                                React.createElement('p', { className: 'text-gray-500 text-center py-4' }, 'No notifications')
                                            )
                                        )
                                    )
                                ),
                                React.createElement('div', { className: 'ml-4 flex items-center' },
                                    React.createElement('div', { className: 'text-sm text-gray-700' },
                                        React.createElement('div', { className: 'font-medium' }, 'Main Organization'),
                                        React.createElement('div', { className: 'text-gray-500' }, `Compliance: ${complianceScore}%`)
                                    )
                                )
                            )
                        )
                    )
                ),

                // Main Content
                React.createElement('main', { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8' },
                    renderActiveTab()
                ),

                // Footer
                React.createElement('footer', { className: 'bg-white border-t border-gray-200 mt-12' },
                    React.createElement('div', { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6' },
                        React.createElement('div', { className: 'md:flex md:items-center md:justify-between' },
                            React.createElement('div', { className: 'flex justify-center md:justify-start space-x-6' },
                                React.createElement('a', { href: '#', className: 'text-gray-400 hover:text-gray-500' },
                                    React.createElement('span', { className: 'sr-only' }, 'Documentation'),
                                    React.createElement(BookOpen, { className: 'h-6 w-6' })
                                ),
                                React.createElement('a', { href: '#', className: 'text-gray-400 hover:text-gray-500' },
                                    React.createElement('span', { className: 'sr-only' }, 'Support'),
                                    React.createElement(MessageSquare, { className: 'h-6 w-6' })
                                )
                            ),
                            React.createElement('div', { className: 'mt-8 md:mt-0 md:order-1 flex items-center justify-center md:justify-end' },
                                React.createElement('p', { className: 'text-center text-sm text-gray-400' },
                                    '© 2025 POPIA Compliance Platform. For demonstration purposes only.'
                                ),
                                React.createElement('div', { className: 'ml-4 flex items-center' },
                                    React.createElement('div', { className: 'h-4 w-px bg-gray-300 mx-2' }),
                                    React.createElement('span', { className: 'text-xs text-gray-500' }, 'v1.0.0')
                                )
                            )
                        )
                    )
                )
            )
        );
    };

    // Render the app
    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(React.createElement(POPIACompliancePlatform, null));
})();
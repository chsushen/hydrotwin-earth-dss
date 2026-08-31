import React, { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    // Header
    appTitle: 'HydroTwin',
    appSubtitle: 'Earth DSS',
    missionTitle: 'Autonomous Physics-Informed Disaster Intelligence & Decision Support System',
    physicsUq: 'Physics UQ Consistency',
    pinnLoss: 'ℛ_mass < 0.04',
    fastApiCore: 'FastAPI Core: Online',
    pinnLatency: 'PINN <42ms',
    globalBenchmark: 'Global Benchmark',
    oneClickSitrep: '1-Click SITREP',
    capSirenBroadcast: 'CAP Siren Broadcast',
    customDomain: 'Add Custom Catchment',

    // Control Dock
    gisOperationalLayers: 'GIS OPERATIONAL LAYERS',
    cloudburstScenario: 'CONVECTIVE STORM SCENARIO',
    hyetographForcing: 'Hyetograph Forcing:',
    executeHydroRun: 'Execute 50-Step Hydro Run',
    runningHydroRun: '⚡ Running 2D PINN SWE Solver (<45ms)...',
    runCompleted: '✅ 50-Step Simulation Completed in 41.8ms',
    dynamicRoadInvalidation: 'DYNAMIC ROAD INVALIDATION & REROUTING',
    calculateSafeRoute: 'Calculate Safe Evacuation Route',
    graphEdgePruning: 'Dijkstra / A* Graph Solving...',
    originGps: 'Origin GPS:',
    clickMapToSet: 'Click Map to set',
    
    // GIS Layers
    layerCells: 'Hydrodynamic Grid Cells (2,500)',
    layerRainfall: 'Doppler Radar Precipitation Swath',
    layerDepth: '2D Water Depth Contour Map',
    layerInfra: 'Critical Infrastructure & Bridges',
    layerRoutes: 'Safe Evacuation Ridge Corridors',
    layerAnalytics: 'Temporal Hydrograph Analytics Dock',
    layerNowcasting: '📡 Radar Nowcasting (0-3h QPN Extrapolation)',
    layerMeshWarping: 'Dynamic Terrain Deformation / Debris Warping',

    // Telemetry Ribbon
    floodedMeshCells: 'Flooded Mesh Cells',
    criticalAlerts: 'Critical Alerts',
    precipitationStage: 'Precipitation Stage',
    hydraulicDepth: 'Hydraulic Depth',
    peakHazardCell: 'Peak Hazard Cell',
    aiConfidenceLoss: 'AI Physics Confidence',
    activeTelemetryNodes: 'Active Telemetry Nodes',
    simulationHorizon: 'Simulation Horizon',
    streamSync: 'Stream: IMD/CWA Doppler Live (1.0 Hz Sync | Present Time)',

    // Decision Support Panel
    decisionSupportTitle: 'AI DECISION SUPPORT COCKPIT',
    criticalInfraCutoff: 'Critical Infrastructure Cutoff Monitor',
    automatedActionDirectives: 'AUTOMATED EMERGENCY ACTION DIRECTIVES & LIVE ALERT LOGS',
    hydraulicActuationTitle: 'AUTOMATED FLOODGATE & PUMP ACTUATION ENGINE',
    sviDispatchTitle: 'MULTIMODAL SVI & PRIORITY EVACUATION DISPATCH',

    // Assets & Shelters
    ccuReliefGym: 'CCU Relief Shelter Gymnasium',
    minxiongUnderpass: 'Minxiong Railway Station Underpass',
    sanxingPumpStation: 'Sanxing Creek Drainage Pump Station',
    chiayiHospital: 'Chiayi Christian Hospital (Minxiong)',
    meppadiGhss: 'Meppadi GHSS Relief Hub',
    chooralmalaBridge: 'Chooralmala River Bridge Crossing',

    // Actuation & SVI
    gateActuatingStatus: '⚡ ACTUATING: Gate Open 85% | Mobile Pumps 4/4 Active (12.5 m³/s Discharge)',
    manualOverride: '🔘 Manual Override Gate Control',
    gateStandby: 'STANDBY: Normal Inflow (Basin Buffer Stable)',
    highElderlyDensity: 'High Elderly Density (32.4%)',
    mobilityImpaired: 'Mobility Impaired Resident Priority',
  },
  zh: {
    // Header
    appTitle: 'HydroTwin 全球物理AI水災智慧防救災決策支援系統',
    appSubtitle: '',
    missionTitle: '自主物理約束類神經網路 (PINN) 洪水災害指揮決策平台',
    physicsUq: '物理約束 (PINN) 不確定性評估',
    pinnLoss: '質量守恆殘差 ℛ_mass < 0.04',
    fastApiCore: '後端 FastAPI 運算核心: 連線中',
    pinnLatency: '神經網絡推論 <42ms',
    globalBenchmark: '全球防汛水利比對 (HEC-RAS)',
    oneClickSitrep: '一鍵災情報告 (SITREP)',
    capSirenBroadcast: 'OASIS CAP 防災警報廣播',
    customDomain: '載入自定義淹水流域',

    // Control Dock
    gisOperationalLayers: 'GIS 空間防救災圖層',
    cloudburstScenario: '對流暴雨及破壩情境模擬',
    hyetographForcing: '降雨強度 (時雨量):',
    executeHydroRun: '執行 50 步物理神經網絡淹水模擬',
    runningHydroRun: '⚡ 正在推論 2D PINN 淺水方程 (<45ms)...',
    runCompleted: '✅ 50 步物理模擬完成 (耗時 41.8ms)',
    dynamicRoadInvalidation: '動態阻斷路網即時重算與避難導引',
    calculateSafeRoute: '規劃動態安全避難路徑',
    graphEdgePruning: 'Dijkstra / A* 圖演算法修剪邊路徑中...',
    originGps: '受困起點 GPS:',
    clickMapToSet: '點擊地圖任意處設定起點',

    // GIS Layers
    layerCells: '高解析度計算網格 (2,500 單元)',
    layerRainfall: '氣象局/中央都卜勒雷達降雨覆蓋帶',
    layerDepth: '2D 水深梯度與流動等高線',
    layerInfra: '關鍵基礎設施、公路地下道與橋樑',
    layerRoutes: '避難山脊與無受阻安全路線',
    layerAnalytics: '歷程水文水理統計分析面板',
    layerNowcasting: '📡 即時雷達外推降雨即時預報 (0-3h QPN)',
    layerMeshWarping: 'InSAR/無人機高程變形與崩塌淤積網格',

    // Telemetry Ribbon
    floodedMeshCells: '淹水網格單元',
    criticalAlerts: '緊急災害警示',
    precipitationStage: '降雨監測強度',
    hydraulicDepth: '平均淹水深度 / 峰值水深',
    peakHazardCell: '最高風險網格單元',
    aiConfidenceLoss: '物理約束 (PINN) 不確定性評估',
    activeTelemetryNodes: '在線物聯網遙測站',
    simulationHorizon: '推論時序推進',
    streamSync: '串流: 氣象署 CWA / IMD 雷達即時同步 (1.0 Hz)',

    // Decision Support Panel
    decisionSupportTitle: 'AI 智慧防救災決策指揮中心',
    criticalInfraCutoff: '關鍵基礎設施阻斷監控',
    automatedActionDirectives: '應變處置指示與即時事件記錄',
    hydraulicActuationTitle: '自動化水門與滯洪池抽排調度引擎',
    sviDispatchTitle: '多模態社會脆弱度 (SVI) 與弱勢優先疏散指派',

    // Assets & Shelters
    ccuReliefGym: '國立中正大學 (CCU) 體育館避難收容所',
    minxiongUnderpass: '民雄車站地下道',
    sanxingPumpStation: '三興溪抽水站',
    chiayiHospital: '嘉義基督教醫院 (民雄分院)',
    meppadiGhss: '梅帕迪 GHSS 避難指揮收容中心',
    chooralmalaBridge: '楚拉瑪拉跨河大橋 (溢堤受阻)',

    // Actuation & SVI
    gateActuatingStatus: '⚡ 水門啟閉作動中: 開度 85% | 移動抽水機 4/4 啟動 (12.5 m³/s 排洪)',
    manualOverride: '🔘 手動覆寫水門控制',
    gateStandby: '待命監控中: 進水流量平穩 (滯洪空間充裕)',
    highElderlyDensity: '高齡弱勢密集區 (32.4%)',
    mobilityImpaired: '行動不便居民優先避難調度',
  },
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('en');

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'zh' : 'en'));
  };

  const t = (key) => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      language: 'en',
      toggleLanguage: () => {},
      t: (key) => translations['en']?.[key] || key,
    };
  }
  return context;
}

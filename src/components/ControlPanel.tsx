import React from 'react';
import '../styles/control-panel.css';

interface ControlPanelProps {
  onReset?: () => void;
}

const ControlPanel: React.FC<ControlPanelProps> = () => {
  return (
    <div className="ui-overlay-container">
      {/* Header */}
      <div className="ui-header-wrapper">
        <div className="ui-header-background">
          <div className="ui-header-content">
            <h1 className="ui-title-main">
              Trasteando con Three.js
            </h1>
            <p className="ui-subtitle-description">
              Haciendo cosas bonitas con partículas (sin entender bien cómo funciona) 🐺
            </p>
          </div>
        </div>
      </div>

      {/* Control Panel - Bottom Right */}
      <div className="ui-stats-panel-wrapper">
        <div className="ui-panel-card">
          <h2 className="ui-panel-title">
            <span className="ui-indicator-dot"></span>
            Controles
          </h2>
          <ul className="ui-control-list">
            <li className="ui-list-item">
              <span className="ui-list-bullet">•</span>
              <span><span className="ui-keyboard-key">Mouse</span> - Rotar vista</span>
            </li>
            <li className="ui-list-item">
              <span className="ui-list-bullet">•</span>
              <span>Las partículas caen por gravedad</span>
            </li>
            <li className="ui-list-item">
              <span className="ui-list-bullet">•</span>
              <span>3000 partículas con ciclo de vida</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Footer Info */}
      <div className="ui-footer-info-wrapper">
        <div className="ui-panel-card ui-panel-card--compact">
          <p className="ui-footer-text">
            Técnicamente impulsado por <span className="ui-tech-badge ui-tech-badge--threejs">Three.js</span> + <span className="ui-tech-badge ui-tech-badge--react">React</span> + <span className="ui-tech-badge ui-tech-badge--tailwind">Tailwind CSS</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;

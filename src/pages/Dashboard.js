import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardVisual from './DashboardVisual';
import DashboardHearing from './DashboardHearing';
import DashboardCognitive from './DashboardCognitive';
import DashboardMobility from './DashboardMobility';
import DashboardMotor from './DashboardMotor';

const Dashboard = () => {
  const navigate = useNavigate();

  // Get user data to determine accessibility mode
  const [user] = useState(() => {
    try {
      const currentEmail = localStorage.getItem('currentUserEmail') || '';
      let saved = '';
      if (currentEmail) saved = localStorage.getItem(`user:${currentEmail}`) || '';
      if (!saved) saved = localStorage.getItem('user') || '';
      if (saved) return JSON.parse(saved);
    } catch {}
    return { accessibilityMode: 'visual' }; // Default
  });

  // Route to appropriate dashboard based on accessibility mode
  const renderDashboard = () => {
    switch (user.accessibilityMode) {
      case 'visual':
        return <DashboardVisual />;
      case 'hearing':
        return <DashboardHearing />;
      case 'cognitive':
        return <DashboardCognitive />;
      case 'mobility':
        return <DashboardMobility />;
      case 'motor':
        return <DashboardMotor />;
      default:
        return <DashboardVisual />;
    }
  };

  return renderDashboard();
};

export default Dashboard;

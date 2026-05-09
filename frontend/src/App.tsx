import { App as AntdApp, Layout, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { WorkspacePage } from './pages/WorkspacePage';

type LoginValues = {
  username: string;
  password: string;
};

export default function App() {
  const [authed, setAuthed] = useState(() => localStorage.getItem('traffic_auth') === 'ok');

  useEffect(() => {
    if (authed) {
      localStorage.setItem('traffic_auth', 'ok');
    } else {
      localStorage.removeItem('traffic_auth');
    }
  }, [authed]);

  function handleLogin(values: LoginValues) {
    if (values.username === 'admin' && values.password === '123456') {
      setAuthed(true);
      return;
    }
    window.alert('用户名或密码错误');
  }

  function handleLogout() {
    setAuthed(false);
  }

  return (
    <AntdApp>
      {authed ? (
        <Layout className="app-layout">
          <WorkspacePage onLogout={handleLogout} />
          <footer className="app-footer">
            <Typography.Text style={{ color: 'rgba(255,255,255,0.68)' }}>
              宏观微观一体化交通组织仿真与分析平台
            </Typography.Text>
          </footer>
        </Layout>
      ) : (
        <LoginPage onLogin={handleLogin} />
      )}
    </AntdApp>
  );
}

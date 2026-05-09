import { Button, Card, Form, Input, Typography } from 'antd';

type LoginValues = {
  username: string;
  password: string;
};

export function LoginPage({ onLogin }: { onLogin: (values: LoginValues) => void }) {
  return (
    <div className="login-page">
      <div className="login-hero">
        <Typography.Title level={2} style={{ color: '#fff', marginBottom: 12 }}>
          宏观微观一体化交通组织仿真与分析平台
        </Typography.Title>
        <Typography.Paragraph style={{ color: 'rgba(255,255,255,0.78)', marginBottom: 0, maxWidth: 520 }}>
          先登录再进入系统，左侧导航切换不同业务板块，每次只展示一个模块内容。
        </Typography.Paragraph>
      </div>

      <Card className="login-card" bordered={false}>
        <Typography.Title level={3} style={{ marginTop: 0, marginBottom: 8 }}>
          系统登录
        </Typography.Title>
        <Typography.Paragraph type="secondary" style={{ marginBottom: 24 }}>
          请输入管理员账号后进入平台。
        </Typography.Paragraph>
        <Form layout="vertical" onFinish={onLogin} requiredMark={false}>
          <Form.Item
            label="用户名"
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
            initialValue="admin"
          >
            <Input size="large" placeholder="请输入用户名" />
          </Form.Item>
          <Form.Item
            label="密码"
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
            initialValue="123456"
          >
            <Input.Password size="large" placeholder="请输入密码" />
          </Form.Item>
          <Button type="primary" size="large" htmlType="submit" block>
            登录进入
          </Button>
        </Form>
      </Card>
    </div>
  );
}

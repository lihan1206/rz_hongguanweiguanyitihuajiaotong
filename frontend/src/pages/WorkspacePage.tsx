import { useEffect, useMemo, useState } from 'react';
import type { Dayjs } from 'dayjs';
import {
  App,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Drawer,
  Empty,
  Form,
  Input,
  InputNumber,
  Layout,
  Menu,
  Progress,
  Row,
  Select,
  Space,
  Spin,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import {
  DatabaseOutlined,
  LineChartOutlined,
  LogoutOutlined,
  PlayCircleOutlined,
  RadarChartOutlined,
  ReloadOutlined,
  SettingOutlined,
  SlidersOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';
import { DeleteDialog } from '../components/DeleteDialog';
import { trafficApi } from '../api/traffic';
import type { Road, Signal, SimulationConfig, SimulationResult, SimulationStatus, SummaryRow } from '../types/traffic';

type EntityKind = 'road' | 'signal' | 'config';
type SectionKey = 'overview' | 'roads' | 'signals' | 'configs' | 'analysis';

type DrawerState =
  | { kind: EntityKind; record?: Road | Signal | SimulationConfig | null }
  | null;

export function WorkspacePage({ onLogout }: { onLogout: () => void }) {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(true);
  const [roads, setRoads] = useState<Road[]>([]);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [configs, setConfigs] = useState<SimulationConfig[]>([]);
  const [results, setResults] = useState<SimulationResult[]>([]);
  const [summary, setSummary] = useState<SummaryRow[]>([]);
  const [status, setStatus] = useState<SimulationStatus>({
    running: false,
    progress: 0,
    message: '等待启动仿真',
    configId: null,
  });
  const [selectedConfigId, setSelectedConfigId] = useState<number | undefined>();
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: EntityKind; id: number; label: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionKey>('overview');

  const selectedConfig = useMemo(
    () => configs.find((item) => item.id === selectedConfigId) ?? configs[0],
    [configs, selectedConfigId],
  );

  useEffect(() => {
    void refreshAll();
  }, []);

  useEffect(() => {
    if (selectedConfig?.id) {
      void refreshAnalysis(selectedConfig.id);
    } else {
      setResults([]);
      setSummary([]);
    }
  }, [selectedConfig?.id]);

  useEffect(() => {
    const timer = window.setInterval(async () => {
      try {
        const next = await trafficApi.getStatus();
        setStatus(next);
      } catch {
        return;
      }
      if (selectedConfig?.id) {
        void refreshAnalysis(selectedConfig.id);
      }
    }, 3000);
    return () => window.clearInterval(timer);
  }, [selectedConfig?.id]);

  async function refreshAll() {
    setLoading(true);
    try {
      const [roadData, signalData, configData, statusData] = await Promise.all([
        trafficApi.getRoads(),
        trafficApi.getSignals(),
        trafficApi.getConfigs(),
        trafficApi.getStatus(),
      ]);
      setRoads(roadData);
      setSignals(signalData);
      setConfigs(configData);
      setStatus(statusData);
      setSelectedConfigId((current) => current ?? configData[0]?.id);
      if (configData[0]?.id) {
        await refreshAnalysis(configData[0].id);
      }
    } catch (error) {
      message.error('页面初始化失败，请检查后端服务是否已启动。');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function refreshAnalysis(configId: number) {
    try {
      const [rawResults, rows] = await Promise.all([
        trafficApi.getResults(configId),
        trafficApi.getSummary(configId),
      ]);
      setResults(rawResults);
      setSummary(rows);
    } catch (error) {
      message.error('分析数据加载失败。');
      console.error(error);
    }
  }

  async function handleSave(values: Record<string, unknown>) {
    if (!drawer) return;
    setSaving(true);
    try {
      if (drawer.kind === 'road') {
        await trafficApi.saveRoad({
          id: (drawer.record as Road | undefined)?.id,
          name: String(values.name),
          startNode: Number(values.startNode),
          endNode: Number(values.endNode),
          lengthM: Number(values.lengthM),
          lanes: Number(values.lanes),
          speedLimitKph: Number(values.speedLimitKph),
        });
        message.success('道路已保存');
      }

      if (drawer.kind === 'signal') {
        await trafficApi.saveSignal({
          id: (drawer.record as Signal | undefined)?.id,
          roadId: Number(values.roadId),
          positionM: Number(values.positionM),
          cycleTimeSec: Number(values.cycleTimeSec),
          greenTimeSec: Number(values.greenTimeSec),
        });
        message.success('信号灯已保存');
      }

      if (drawer.kind === 'config') {
        await trafficApi.saveConfig({
          id: (drawer.record as SimulationConfig | undefined)?.id,
          name: String(values.name),
          startTime: dayjs(values.startTime as Dayjs).format('YYYY-MM-DDTHH:mm:ss'),
          endTime: dayjs(values.endTime as Dayjs).format('YYYY-MM-DDTHH:mm:ss'),
          vehicleGenerationRate: Number(values.vehicleGenerationRate),
        });
        message.success('仿真配置已保存');
      }

      setDrawer(null);
      await refreshAll();
    } catch (error) {
      message.error('保存失败，请检查输入内容。');
      console.error(error);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === 'road') await trafficApi.deleteRoad(deleteTarget.id);
      if (deleteTarget.kind === 'signal') await trafficApi.deleteSignal(deleteTarget.id);
      if (deleteTarget.kind === 'config') await trafficApi.deleteConfig(deleteTarget.id);
      message.success('删除成功');
      setDeleteTarget(null);
      await refreshAll();
    } catch (error) {
      message.error('删除失败，请稍后重试。');
      console.error(error);
    }
  }

  async function startSimulation() {
    if (!selectedConfig?.id) {
      message.warning('请先选择一个仿真配置');
      return;
    }
    setRunning(true);
    try {
      await trafficApi.runSimulation(selectedConfig.id);
      message.success('仿真已启动');
      await refreshAll();
    } catch (error) {
      message.error('启动失败，请先确认道路、信号灯和配置数据完整。');
      console.error(error);
    } finally {
      setRunning(false);
    }
  }

  const chartOption = useMemo(() => {
    const roadsById = new Map(roads.map((road) => [road.id, road.name]));
    return {
      tooltip: { trigger: 'axis' },
      legend: { data: ['平均速度', '平均密度'] },
      grid: { left: 16, right: 20, top: 48, bottom: 24, containLabel: true },
      xAxis: {
        type: 'category',
        data: summary.map((item) => roadsById.get(item.roadId) ?? `道路 ${item.roadId}`),
      },
      yAxis: [
        { type: 'value', name: '速度(km/h)' },
        { type: 'value', name: '密度(辆/km)', position: 'right' },
      ],
      series: [
        { name: '平均速度', type: 'bar', data: summary.map((item) => item.avgSpeedKph), itemStyle: { color: '#1677ff' } },
        { name: '平均密度', type: 'line', yAxisIndex: 1, smooth: true, data: summary.map((item) => item.avgDensityVehiclePerKm), itemStyle: { color: '#ff7a45' } },
      ],
    };
  }, [roads, summary]);

  const analysisStats = useMemo(() => {
    const avgSpeed = summary.length ? summary.reduce((total, item) => total + item.avgSpeedKph, 0) / summary.length : 0;
    const avgDensity = summary.length ? summary.reduce((total, item) => total + item.avgDensityVehiclePerKm, 0) / summary.length : 0;
    return {
      avgSpeed: Number(avgSpeed.toFixed(1)),
      avgDensity: Number(avgDensity.toFixed(1)),
      resultCount: results.length,
      latestTimestamp: results.length ? results[results.length - 1].timestamp : '',
    };
  }, [results, summary]);

  const roadColumns = [
    { title: '道路名称', dataIndex: 'name' },
    { title: '起点', dataIndex: 'startNode' },
    { title: '终点', dataIndex: 'endNode' },
    { title: '长度(米)', dataIndex: 'lengthM' },
    { title: '车道数', dataIndex: 'lanes' },
    { title: '限速(km/h)', dataIndex: 'speedLimitKph' },
    {
      title: '操作',
      render: (_: unknown, row: Road) => (
        <Space>
          <Button size="small" onClick={() => setDrawer({ kind: 'road', record: row })}>
            编辑
          </Button>
          <Button size="small" danger onClick={() => setDeleteTarget({ kind: 'road', id: row.id, label: row.name })}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const signalColumns = [
    {
      title: '道路',
      dataIndex: 'roadId',
      render: (value: number) => roads.find((item) => item.id === value)?.name ?? `道路 ${value}`,
    },
    { title: '位置(米)', dataIndex: 'positionM' },
    { title: '周期(秒)', dataIndex: 'cycleTimeSec' },
    { title: '绿灯(秒)', dataIndex: 'greenTimeSec' },
    {
      title: '操作',
      render: (_: unknown, row: Signal) => (
        <Space>
          <Button size="small" onClick={() => setDrawer({ kind: 'signal', record: row })}>
            编辑
          </Button>
          <Button size="small" danger onClick={() => setDeleteTarget({ kind: 'signal', id: row.id, label: `信号灯 #${row.id}` })}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const configColumns = [
    { title: '方案名称', dataIndex: 'name' },
    { title: '开始时间', dataIndex: 'startTime' },
    { title: '结束时间', dataIndex: 'endTime' },
    { title: '车流生成率', dataIndex: 'vehicleGenerationRate' },
    {
      title: '操作',
      render: (_: unknown, row: SimulationConfig) => (
        <Space>
          <Button size="small" onClick={() => setDrawer({ kind: 'config', record: row })}>
            编辑
          </Button>
          <Button size="small" danger onClick={() => setDeleteTarget({ kind: 'config', id: row.id, label: row.name })}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const navItems = [
    { key: 'overview', label: '总览', icon: <RadarChartOutlined /> },
    { key: 'roads', label: '道路管理', icon: <SlidersOutlined /> },
    { key: 'signals', label: '信号灯管理', icon: <DatabaseOutlined /> },
    { key: 'configs', label: '仿真配置', icon: <SettingOutlined /> },
    { key: 'analysis', label: '结果分析', icon: <LineChartOutlined /> },
  ];

  if (loading) {
    return (
      <div className="workspace-loading">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout className="workspace-layout">
      <Layout.Sider width={260} className="workspace-sider" breakpoint="lg" collapsedWidth={0}>
        <div className="sider-brand">
          <Typography.Title level={4} style={{ color: '#fff', margin: 0 }}>
            宏观微观一体化交通组织仿真与分析平台
          </Typography.Title>
          <Typography.Text style={{ color: 'rgba(255,255,255,0.72)' }}>
            左侧导航，单模块展示
          </Typography.Text>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[activeSection]}
          items={navItems}
          onClick={(info) => setActiveSection(info.key as SectionKey)}
          style={{ background: 'transparent', borderInlineEnd: 0 }}
        />
        <div className="sider-actions">
          <Button block icon={<LogoutOutlined />} onClick={onLogout}>
            退出登录
          </Button>
        </div>
      </Layout.Sider>

      <Layout className="workspace-main">
        <Layout.Header className="workspace-header">
          <div>
            <Typography.Title level={3} style={{ margin: 0 }}>
              宏观微观一体化交通组织仿真与分析平台
            </Typography.Title>
            <Typography.Text type="secondary">当前仅展示一个业务板块的内容，避免页面过于拥挤。</Typography.Text>
          </div>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={() => void refreshAll()}>
              刷新数据
            </Button>
            <Button type="primary" icon={<PlayCircleOutlined />} loading={running || status.running} onClick={() => void startSimulation()}>
              启动仿真
            </Button>
          </Space>
        </Layout.Header>

        <Layout.Content className="workspace-content">
          {activeSection === 'overview' && (
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              <Row gutter={[16, 16]}>
                <Col xs={24} md={8}>
                  <Card className="glass-card">
                    <Statistic title="道路数量" value={roads.length} />
                  </Card>
                </Col>
                <Col xs={24} md={8}>
                  <Card className="glass-card">
                    <Statistic title="信号灯数量" value={signals.length} />
                  </Card>
                </Col>
                <Col xs={24} md={8}>
                  <Card className="glass-card">
                    <Statistic title="仿真方案" value={configs.length} />
                  </Card>
                </Col>
              </Row>
              <Card className="glass-card" title="仿真状态">
                <Space direction="vertical" size={16} style={{ width: '100%' }}>
                  <Descriptions column={2} size="small">
                    <Descriptions.Item label="状态">
                      {status.running ? <Tag color="green">运行中</Tag> : <Tag>已停止</Tag>}
                    </Descriptions.Item>
                    <Descriptions.Item label="进度">{status.progress}%</Descriptions.Item>
                    <Descriptions.Item label="当前方案">{selectedConfig?.name ?? '暂无'}</Descriptions.Item>
                    <Descriptions.Item label="提示">{status.message}</Descriptions.Item>
                  </Descriptions>
                  <Progress percent={status.progress} status={status.running ? 'active' : 'success'} />
                </Space>
              </Card>
            </Space>
          )}

          {activeSection === 'roads' && (
            <Card
              className="glass-card"
              title="道路管理"
              extra={
                <Button type="primary" onClick={() => setDrawer({ kind: 'road', record: null })}>
                  新增道路
                </Button>
              }
            >
              <Table rowKey="id" size="middle" pagination={false} dataSource={roads} columns={roadColumns} />
            </Card>
          )}

          {activeSection === 'signals' && (
            <Card
              className="glass-card"
              title="信号灯管理"
              extra={
                <Button type="primary" onClick={() => setDrawer({ kind: 'signal', record: null })}>
                  新增信号灯
                </Button>
              }
            >
              <Table rowKey="id" size="middle" pagination={false} dataSource={signals} columns={signalColumns} />
            </Card>
          )}

          {activeSection === 'configs' && (
            <Card
              className="glass-card"
              title="仿真配置"
              extra={
                <Button type="primary" onClick={() => setDrawer({ kind: 'config', record: null })}>
                  新增配置
                </Button>
              }
            >
              <Space direction="vertical" size={16} style={{ width: '100%' }}>
                <Descriptions column={2} size="small">
                  <Descriptions.Item label="选中方案">{selectedConfig?.name ?? '暂无'}</Descriptions.Item>
                  <Descriptions.Item label="方案数量">{configs.length}</Descriptions.Item>
                </Descriptions>
                <Table rowKey="id" size="middle" pagination={false} dataSource={configs} columns={configColumns} />
              </Space>
            </Card>
          )}

          {activeSection === 'analysis' && (
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              <Row gutter={[16, 16]}>
                <Col xs={24} md={6}>
                  <Card className="glass-card">
                    <Statistic title="结果记录" value={analysisStats.resultCount} />
                  </Card>
                </Col>
                <Col xs={24} md={6}>
                  <Card className="glass-card">
                    <Statistic title="平均速度" value={analysisStats.avgSpeed} suffix="km/h" />
                  </Card>
                </Col>
                <Col xs={24} md={6}>
                  <Card className="glass-card">
                    <Statistic title="平均密度" value={analysisStats.avgDensity} suffix="辆/km" />
                  </Card>
                </Col>
                <Col xs={24} md={6}>
                  <Card className="glass-card">
                    <Statistic title="最新时间" value={analysisStats.latestTimestamp || '暂无'} />
                  </Card>
                </Col>
              </Row>

              <Card
                className="glass-card"
                title="分析结果"
                extra={
                  <Select
                    style={{ width: 220 }}
                    value={selectedConfig?.id}
                    onChange={(value) => setSelectedConfigId(value)}
                    options={configs.map((item) => ({ label: item.name, value: item.id }))}
                    placeholder="选择仿真方案"
                  />
                }
              >
                {summary.length > 0 ? (
                  <ReactECharts option={chartOption} style={{ height: 360 }} />
                ) : (
                  <Empty description="暂无分析结果，请先生成仿真数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                )}
              </Card>

              <Card className="glass-card" title="分析汇总">
                <Table
                  rowKey="roadId"
                  pagination={false}
                  dataSource={summary}
                  columns={[
                    { title: '道路', dataIndex: 'roadId', render: (value: number) => roads.find((item) => item.id === value)?.name ?? `道路 ${value}` },
                    { title: '平均速度(km/h)', dataIndex: 'avgSpeedKph' },
                    { title: '平均密度(辆/km)', dataIndex: 'avgDensityVehiclePerKm' },
                    { title: '样本数', dataIndex: 'samples' },
                  ]}
                />
              </Card>

              <Card className="glass-card" title="结果明细">
                <Table
                  rowKey="id"
                  pagination={{ pageSize: 8 }}
                  dataSource={results}
                  columns={[
                    { title: '时间', dataIndex: 'timestamp' },
                    { title: '道路', dataIndex: 'roadId', render: (value: number) => roads.find((item) => item.id === value)?.name ?? `道路 ${value}` },
                    { title: '平均速度(km/h)', dataIndex: 'avgSpeedKph' },
                    { title: '平均密度(辆/km)', dataIndex: 'densityVehiclePerKm' },
                  ]}
                />
              </Card>
            </Space>
          )}
        </Layout.Content>
      </Layout>

      <ManageDrawer drawer={drawer} roads={roads} onClose={() => setDrawer(null)} onSubmit={handleSave} saving={saving} />
      <DeleteDialog
        open={Boolean(deleteTarget)}
        title="确认删除"
        content={deleteTarget ? `你确定要删除“${deleteTarget.label}”吗？删除后将无法恢复。` : ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </Layout>
  );
}

function ManageDrawer({
  drawer,
  roads,
  onClose,
  onSubmit,
  saving,
}: {
  drawer: DrawerState;
  roads: Road[];
  onClose: () => void;
  onSubmit: (values: Record<string, unknown>) => Promise<void>;
  saving: boolean;
}) {
  const [form] = Form.useForm();
  const titleMap = { road: '道路', signal: '信号灯', config: '仿真配置' } as const;

  useEffect(() => {
    if (!drawer) return;
    const record = drawer.record as Record<string, unknown> | undefined;
    form.setFieldsValue(record ?? {});
    if (drawer.kind === 'config' && record) {
      form.setFieldValue('startTime', dayjs(String(record.startTime)));
      form.setFieldValue('endTime', dayjs(String(record.endTime)));
    }
  }, [drawer, form]);

  return (
    <Drawer
      open={Boolean(drawer)}
      onClose={onClose}
      width={520}
      title={`${drawer?.record ? '编辑' : '新增'}${drawer ? titleMap[drawer.kind] : ''}`}
      destroyOnHidden
      styles={{ body: { paddingBottom: 24 } }}
    >
      {drawer?.kind === 'road' && (
        <Form layout="vertical" form={form} onFinish={onSubmit}>
          <Form.Item label="道路名称" name="name" rules={[{ required: true, message: '请输入道路名称' }]}>
            <Input placeholder="请输入道路名称" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="起点编号" name="startNode" rules={[{ required: true, message: '请输入起点编号' }]}>
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="终点编号" name="endNode" rules={[{ required: true, message: '请输入终点编号' }]}>
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="长度(米)" name="lengthM" rules={[{ required: true, message: '请输入长度' }]}>
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="车道数" name="lanes" rules={[{ required: true, message: '请输入车道数' }]}>
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="限速(km/h)" name="speedLimitKph" rules={[{ required: true, message: '请输入限速' }]}>
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={saving} block>
            保存道路
          </Button>
        </Form>
      )}

      {drawer?.kind === 'signal' && (
        <Form layout="vertical" form={form} onFinish={onSubmit}>
          <Form.Item label="所属道路" name="roadId" rules={[{ required: true, message: '请选择所属道路' }]}>
            <Select options={roads.map((road) => ({ label: road.name, value: road.id }))} placeholder="请选择道路" />
          </Form.Item>
          <Form.Item label="位置(米)" name="positionM" rules={[{ required: true, message: '请输入位置' }]}>
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="周期(秒)" name="cycleTimeSec" rules={[{ required: true, message: '请输入周期' }]}>
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="绿灯(秒)" name="greenTimeSec" rules={[{ required: true, message: '请输入绿灯时长' }]}>
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </Col>
          </Row>
          <Button type="primary" htmlType="submit" loading={saving} block>
            保存信号灯
          </Button>
        </Form>
      )}

      {drawer?.kind === 'config' && (
        <Form layout="vertical" form={form} onFinish={onSubmit}>
          <Form.Item label="方案名称" name="name" rules={[{ required: true, message: '请输入方案名称' }]}>
            <Input placeholder="请输入方案名称" />
          </Form.Item>
          <Form.Item label="开始时间" name="startTime" rules={[{ required: true, message: '请选择开始时间' }]}>
            <DatePicker showTime style={{ width: '100%' }} format="YYYY-MM-DD HH:mm:ss" />
          </Form.Item>
          <Form.Item label="结束时间" name="endTime" rules={[{ required: true, message: '请选择结束时间' }]}>
            <DatePicker showTime style={{ width: '100%' }} format="YYYY-MM-DD HH:mm:ss" />
          </Form.Item>
          <Form.Item label="车流生成率" name="vehicleGenerationRate" rules={[{ required: true, message: '请输入生成率' }]}>
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={saving} block>
            保存仿真配置
          </Button>
        </Form>
      )}
    </Drawer>
  );
}

import { Button, Modal, Space, Typography } from 'antd';

type Props = {
  open: boolean;
  title: string;
  content: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmLoading?: boolean;
};

export function DeleteDialog({ open, title, content, onCancel, onConfirm, confirmLoading }: Props) {
  return (
    <Modal
      open={open}
      onCancel={onCancel}
      centered
      footer={null}
      title={title}
      destroyOnHidden
      maskStyle={{ backdropFilter: 'blur(6px)' }}
    >
      <Space direction="vertical" size={14} style={{ width: '100%' }}>
        <Typography.Paragraph style={{ margin: 0, color: 'rgba(0,0,0,0.72)' }}>
          {content}
        </Typography.Paragraph>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <Button onClick={onCancel}>取消</Button>
          <Button danger type="primary" loading={confirmLoading} onClick={onConfirm}>
            确认删除
          </Button>
        </div>
      </Space>
    </Modal>
  );
}

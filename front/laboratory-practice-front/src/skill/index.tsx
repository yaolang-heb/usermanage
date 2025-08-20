import { useMutation, useQuery } from '@apollo/client';
import {
  Button,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Space,
  Table,
  Tooltip,
} from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';

import {
  CREATESKILL_MUTATION,
  DELETESKILL_MUTATION,
  GETSKILL_QUERY,
  UPDATESKILL_MUTATION,
} from './api';

interface Skills {
  id: number;
  name: string;
  description: string;
  createdDate: Date;
  manager?: {
    name: string;
  }[];
}

interface SearchInput {
  name?: string;
  description?: string;
}

export default function Skill() {
  const [form] = Form.useForm();
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [skills, setSkills] = useState<Skills[]>([]);
  const [editingSkill, seteEditingSkill] = useState<Skills | null>(null);
  const { loading, error, refetch } = useQuery(GETSKILL_QUERY, {
    fetchPolicy: 'cache-and-network', // 优先使用缓存，同时总是从网络更新
    variables: { search: null },
    onCompleted: (data) => {
      setSkills(data?.getSkills || []);
    },
    onError: (err) => console.error('GraphQL Error:', err),
  });

  const handleSearch = (values: { name?: string; description?: string }) => {
    const search: SearchInput = {};
    if (values.name) search.name = values.name;
    if (values.description) search.description = values.description;
    refetch({ search });
  };

  const handleReset = () => {
    form.resetFields();
    refetch({ search: null });
  };

  const [deleteSkill, { loading: deleteLoading }] = useMutation(DELETESKILL_MUTATION, {
    onCompleted: () => {
      message.success('技能删除成功');
      refetch();
    },
    onError: (err) => {
      message.error(`删除失败: ${err.message}`);
    },
  });

  const handleDelete = (id: number | string) => {
    const intId = typeof id === 'string' ? parseInt(id, 10) : id;
    deleteSkill({
      variables: { id: intId },
    });
  };

  const [createSkill, { loading: createLoading }] = useMutation(CREATESKILL_MUTATION, {
    onCompleted: () => {
      message.success('经历创建成功');
      setCreateOpen(false);
      refetch();
    },
    onError: (err) => {
      message.error(`创建失败:${err.message}`);
    },
  });

  const handleCreate = () => {
    setCreateOpen(true);
    createForm.resetFields();
  };

  const handleCreateSubmit = () => {
    createForm.validateFields().then((values) => {
      const formattedValues = {
        ...values,
      };

      createSkill({
        variables: {
          createSkill: formattedValues,
        },
      });
    });
  };

  const [updateSkill, { loading: updateLoading }] = useMutation(UPDATESKILL_MUTATION, {
    onCompleted: () => {
      message.success('技能信息更新成功');
      setUpdateOpen(false);
      refetch();
    },
    onError: (err) => {
      message.error(`更新失败: ${err.message}`);
    },
  });
  const handleEdit = (skill: Skills) => {
    seteEditingSkill(skill);
    setUpdateOpen(true);
    editForm.setFieldsValue({
      ...skill,
    });
  };
  const handleEditSubmit = () => {
    editForm.validateFields().then((values) => {
      updateSkill({
        variables: {
          updateSkill: {
            ...values,
            id: editingSkill?.id,
          },
        },
      });
    });
  };

  const columns = [
    {
      title: '序号',
      key: 'key',
      align: 'center',
      render: (_, __, index) => index + 1, // 使用 render 函数生成序号
    },
    {
      title: '技能名称',
      dataIndex: 'name',
      key: 'name',
      align: 'center',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'descroption',
      align: 'center',
    },
    {
      title: '创建时间',
      dataIndex: 'createdDate',
      key: 'createdDate',
      align: 'center',
      render: (createdDate) =>
        createdDate ? dayjs(createdDate).format('YYYY-MM-DD') : '-',
    },
    {
      title: '拥有技能用户名称',
      dataIndex: 'userName',
      key: 'userName',
      align: 'center',
      render: (_, record: Skills) => {
        // record.manager?.name || '无用户',
        if (!record.manager || record.manager.length === 0) {
          return '-';
          // return record.manager.map((m) => m.name).join(',');
        }

        const userNames = record.manager.map((user) => user.name);
        const displayUsers = userNames.slice(0, 3);
        const restUsers = userNames.slice(3);
        const restCount = restUsers.length;

        return (
          <Space wrap>
            {displayUsers.map((user, index) => (
              <Tooltip key={index} title={user}>
                <Button size="small">{user}</Button>
              </Tooltip>
            ))}

            {restCount > 0 && (
              <Tooltip
                title={
                  <div>
                    {userNames.map((user, idx) => (
                      <div key={idx}>{user}</div>
                    ))}
                  </div>
                }
                mouseEnterDelay={0.3}
                placement="top"
              >
                <Button size="small" type="dashed">
                  +{restCount}
                </Button>
              </Tooltip>
            )}
          </Space>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      align: 'center',
      render: (_, record: Skills) => (
        <Space size="middle">
          <Button type="link" onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定要删除该用户吗？"
            description="此操作不可逆，请谨慎操作"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      {error && (
        <div style={{ color: 'red', padding: '10px 20px' }}>错误: {error.message}</div>
      )}

      <Modal
        title="更新技能信息"
        open={updateOpen}
        onCancel={() => setUpdateOpen(false)}
        onOk={handleEditSubmit}
        confirmLoading={updateLoading}
        cancelText="取消"
        okText="确定"
      >
        <Form form={editForm} layout="vertical">
          <Form.Item  name="id" hidden>
            <Input hidden />
          </Form.Item>

          <Form.Item label="技能名称" name="name" rules={[{ message: '请输入技能名称' }]}>
            <Input />
          </Form.Item>

          <Form.Item
            label="技能描述"
            name="description"
            rules={[{ message: '请输入技能描述' }]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="创建技能信息"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={handleCreateSubmit}
        confirmLoading={createLoading}
        cancelText="取消"
        okText="确定"
      >
        <Form form={createForm} layout="vertical">
          <Form.Item
            label="技能名称"
            name="name"
            rules={[{ required: true, message: '请输入技能名称' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="技能描述"
            name="description"
            rules={[{ required: true, message: '请输入技能描述' }]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Form
        form={form}
        name="validateOnly"
        layout="inline"
        style={{ margin: '20px' }}
        onFinish={handleSearch}
      >
        <Form.Item name="name">
          <Input placeholder="请输入技能名称" allowClear />
        </Form.Item>
        <Form.Item name="description">
          <Input placeholder="请输入技能描述" allowClear />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              搜索
            </Button>
            <Button htmlType="reset" onClick={handleReset} disabled={loading}>
              重置
            </Button>
          </Space>
        </Form.Item>
        <Form.Item style={{ marginLeft: 'auto' }}>
          <Button onClick={handleCreate} loading={createLoading}>
            添加技能
          </Button>
        </Form.Item>
      </Form>

      <Table
        columns={columns}
        dataSource={skills || []}
        rowKey={(record) => record.id}
        loading={loading || deleteLoading}
        style={{ marginLeft: '20px' }}
      />
    </>
  );
}

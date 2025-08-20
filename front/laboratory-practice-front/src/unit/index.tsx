import { useLazyQuery, useMutation } from '@apollo/client';
import { Button, Form, Input, message, Modal, Popconfirm, Space, Table } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';

import {
  CREATEUNIT_MUTATION,
  DELETEUNIT_MUTATION,
  GETUNIT_QUERY,
  UPDATEUNIT_MUTATION,
} from './apis';

interface Units {
  id: number;
  number: string;
  name: string;
  createdDate: Date;
}

interface SearchInput {
  number?: string;
  name?: string;
}

export default function Unit() {
  const [form] = Form.useForm();
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [units, setUnits] = useState<Units[]>([]);
  const [editingUnit, seteEditingUnit] = useState<Units | null>(null);
  const [getUnits, { loading, data, error, refetch }] = useLazyQuery(GETUNIT_QUERY, {
    onError: (err) => console.error('GraphQL Error:', err),
  });

  useEffect(() => {
    getUnits({
      variables: { search: null },
    }); // 不传参数获取所有数据
  }, [getUnits]);

  // 当数据变化时更新状态
  useEffect(() => {
    if (data?.getUnits) {
      setUnits(data.getUnits);
    }
  }, [data]);

  const handleSearch = (values: { number?: string; name?: string }) => {
    const search: SearchInput = {};
    if (values.number) search.number = values.number;
    if (values.name) search.name = values.name;
    console.log('Sending search:', search);
    getUnits({ variables: { search } });
  };

  // 处理重置
  const handleReset = () => {
    form.resetFields();
    getUnits({ variables: { search: null } }); // 重新获取所有数据
  };

  const [deleteUnit, { loading: deleteLoading }] = useMutation(DELETEUNIT_MUTATION, {
    onCompleted: () => {
      message.success('用户删除成功');
      refetch();
    },
    onError: (err) => {
      message.error(`删除失败: ${err.message}`);
    },
  });

  const handleDelete = (id: number) => {
    deleteUnit({
      variables: { id },
    });
  };

  const [createUnit, { loading: createLoading }] = useMutation(CREATEUNIT_MUTATION, {
    onCompleted: () => {
      message.success('单位创建成功');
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

      createUnit({
        variables: {
          createUnit: formattedValues,
        },
      });
    });
  };

  const [updateUnit, { loading: updateLoading }] = useMutation(UPDATEUNIT_MUTATION, {
    onCompleted: () => {
      message.success('单位信息更新成功');
      setUpdateOpen(false);
      refetch();
    },
    onError: (err) => {
      message.error(`更新失败: ${err.message}`);
    },
  });
  const handleEdit = (unit: Units) => {
    seteEditingUnit(unit);
    setUpdateOpen(true);
    editForm.setFieldsValue({
      ...unit,
    });
  };
  const handleEditSubmit = () => {
    editForm.validateFields().then((values) => {
      updateUnit({
        variables: {
          updateUnit: {
            ...values,
            id: editingUnit?.id,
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
      title: '单位编号',
      dataIndex: 'number',
      key: 'number',
      align: 'center',
    },
    {
      title: '单位名称',
      dataIndex: 'name',
      key: 'name',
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
      title: '操作',
      key: 'action',
      align: 'center',
      render: (_, record: Units) => (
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
        title="更新单位信息"
        open={updateOpen}
        onCancel={() => setUpdateOpen(false)}
        onOk={handleEditSubmit}
        confirmLoading={updateLoading}
        cancelText="取消"
        okText="确定"
      >
        <Form form={editForm} layout="vertical">
          <Form.Item name="id" hidden>
            <Input hidden />
          </Form.Item>

          <Form.Item label="单位代码" name="number">
            <Input />
          </Form.Item>

          <Form.Item label="单位名称" name="name" rules={[{ message: '请输入单位名称' }]}>
            <Input />
          </Form.Item>

          {/* <Form.Item
            label="创建时间"
            name="createdDate"
            rules={[{ message: '请输入创建时间' }]}
          >
            <Input />
          </Form.Item> */}
        </Form>
      </Modal>

      <Modal
        title="创建单位信息"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={handleCreateSubmit}
        confirmLoading={createLoading}
        cancelText="取消"
        okText="确定"
      >
        <Form form={createForm} layout="vertical">
          <Form.Item label="单位代码" name="number" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item
            label="单位名称"
            name="name"
            rules={[{ required: true, message: '请输入单位名称' }]}
          >
            <Input />
          </Form.Item>

          {/* <Form.Item
            label="创建时间"
            name="createdDate"
            rules={[{ message: '请输入创建时间' }]}
          >
            <Input />
          </Form.Item> */}
        </Form>
      </Modal>

      <Form
        form={form}
        name="validateOnly"
        layout="inline"
        style={{ margin: '20px' }}
        onFinish={handleSearch}
      >
        <Form.Item name="number">
          <Input placeholder="请输入单位编号" allowClear />
        </Form.Item>
        <Form.Item name="name">
          <Input placeholder="请输入单位名称" allowClear />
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
            添加单位
          </Button>
        </Form.Item>
      </Form>

      <Table
        columns={columns}
        dataSource={units || []}
        rowKey={(record) => record.id}
        loading={loading || deleteLoading}
        style={{ marginLeft: '20px' }}
      />
    </>
  );
}

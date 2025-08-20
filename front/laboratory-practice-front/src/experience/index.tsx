import 'dayjs/locale/zh-cn';

import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import { areaList } from '@vant/area-data';
import {
  Button,
  Cascader,
  ConfigProvider,
  DatePicker,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
} from 'antd';
import zhCN from 'antd/es/locale/zh_CN';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';

import { convertAreaData, GETUSER_QUERY } from '@/user';

import {
  CREATEEXPERIENCE_MUTATION,
  DELETEEXPERIENCE_MUTATION,
  GETEXPEXPERIENCE_QUERY,
  UPDATEEXPERIENCE_MUTATION,
} from './api';

interface Experiences {
  id: number;
  workName: string;
  address: string;
  startDate: Date;
  endDate: Date;
  createDate: Date;
  manager: {
    id: number;
    name: string;
  };
}

interface SearchInput {
  workName?: string;
  address?: string;
}

const { RangePicker } = DatePicker;
export default function Experience() {
  const [form] = Form.useForm();
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [createOpen, setCreateOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [experiences, setExperiences] = useState<Experiences[]>([]);
  const [editingExperience, seteEditingExperience] = useState<Experiences | null>(null);
  const areaData = convertAreaData();
  const { data: userData, loading: userLoading } = useQuery(GETUSER_QUERY, {
    variables: { search: null },
  });
  const users = userData?.getuser || [];
  const [getExperience, { loading, data, error, refetch }] = useLazyQuery(
    GETEXPEXPERIENCE_QUERY,
    {
      onError: (err) => console.error('GraphQL Error:', err),
    },
  );

  useEffect(() => {
    getExperience({
      variables: { search: null },
    }); // 不传参数获取所有数据
  }, [getExperience]);

  // 当数据变化时更新状态
  useEffect(() => {
    if (data?.getExperience) {
      setExperiences(data.getExperience);
    }
  }, [data]);

  const handleSearch = (values: { workName?: string; address?: string }) => {
    const search: SearchInput = {};
    if (values.workName) search.workName = values.workName;
    if (values.address) search.address = values.address;
    console.log('Sending search:', search);
    getExperience({ variables: { search } });
  };

  const handleReset = () => {
    form.resetFields();
    getExperience({ variables: { search: null } }); // 重新获取所有数据
  };

  const [deleteExperience, { loading: deleteLoading }] = useMutation(
    DELETEEXPERIENCE_MUTATION,
    {
      onCompleted: () => {
        message.success('经历删除成功');
        refetch();
      },
      onError: (err) => {
        message.error(`删除失败: ${err.message}`);
      },
    },
  );

  const handleDelete = (id: number | string) => {
    const intId = typeof id === 'string' ? parseInt(id, 10) : id;
    deleteExperience({
      variables: { id: intId },
    });
  };

  const [createExperience, { loading: createLoading }] = useMutation(
    CREATEEXPERIENCE_MUTATION,
    {
      onCompleted: () => {
        message.success('经历创建成功');
        setCreateOpen(false);
        refetch();
      },
      onError: (err) => {
        message.error(`创建失败:${err.message}`);
      },
    },
  );

  const handleCreate = () => {
    setCreateOpen(true);
    createForm.resetFields();
  };

  const handleCreateSubmit = () => {
    createForm.validateFields().then((values) => {
      const addressArray = values.addressArray || [];
      const address = addressArray.reduce((acc: any, code: any, index: number) => {
        const areaLevel =
          index === 0
            ? areaList.province_list
            : index === 1
            ? areaList.city_list
            : areaList.county_list;
        return acc + (acc ? ' ' : '') + areaLevel[code];
      }, '');
      const { userManageId } = values;
      const [startDate, endDate] = values.dateRange || [null, null];
      const formattedValues = {
        workName: values.workName,
        address,
        startDate: startDate ? startDate.toISOString() : null,
        endDate: endDate ? endDate.toISOString() : null,
      };

      createExperience({
        variables: {
          userManageId: Number(userManageId),
          createExperienceInput: formattedValues,
        },
      });
    });
  };

  const [updateExperience, { loading: updateLoading }] = useMutation(
    UPDATEEXPERIENCE_MUTATION,
    {
      onCompleted: () => {
        message.success('经历信息更新成功');
        setUpdateOpen(false);
        refetch();
      },
      onError: (err) => {
        message.error(`更新失败: ${err.message}`);
      },
    },
  );
  const handleEdit = (experience: Experiences) => {
    seteEditingExperience(experience);
    setUpdateOpen(true);
    const parseDate = (dateString: string | Date) => {
      if (!dateString) return null;
      return dayjs(dateString);
    };
    let addressArray: string[] = [];
    if (experience.address) {
      const addressParts = experience.address.split(' ');
      const areaMaps = [areaList.province_list, areaList.city_list, areaList.county_list];

      addressArray = addressParts
        .map((part, index) => {
          const areaMap = areaMaps[index];
          return Object.keys(areaMap).find((key) => areaMap[key] === part) || '';
        })
        .filter(Boolean);
    }
    editForm.setFieldsValue({
      ...experience,
      managerId: experience.manager.id,
      addressArray,
      dateRange: [parseDate(experience.startDate), parseDate(experience.endDate)],
    });
  };
  const handleEditSubmit = () => {
    editForm.validateFields().then((values) => {
      const addressArray = values.addressArray || [];
      const address = addressArray.reduce((acc, code, index) => {
        const areaLevel =
          index === 0
            ? areaList.province_list
            : index === 1
            ? areaList.city_list
            : areaList.county_list;
        return acc + (acc ? ' ' : '') + areaLevel[code];
      }, '');
      const [startDate, endDate] = values.dateRange || [null, null];
      const updataData = {
        id: parseInt(editingExperience?.id, 10),
        managerId: parseInt(values.managerId, 10),
        workName: values.workName,
        address,
        startDate: startDate ? startDate.toISOString() : null,
        endDate: endDate ? endDate.toISOString() : null,
      };
      updateExperience({
        variables: {
          updateExperience: updataData,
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
      title: '工作或学习名称',
      dataIndex: 'workName',
      key: 'workName',
      align: 'center',
    },
    {
      title: '地址',
      dataIndex: 'address',
      key: 'address',
      align: 'center',
    },
    {
      title: '开始时间',
      dataIndex: 'startDate',
      key: 'startDate',
      align: 'center',
      render: (startDate) => (startDate ? dayjs(startDate).format('YYYY-MM-DD') : '-'),
    },
    {
      title: '结束时间',
      dataIndex: 'endDate',
      key: 'endDate',
      align: 'center',
      render: (endDate) => (endDate ? dayjs(endDate).format('YYYY-MM-DD') : '-'),
    },
    {
      title: '创建时间',
      dataIndex: 'createDate',
      key: 'createDate',
      align: 'center',
      render: (createDate) => (createDate ? dayjs(createDate).format('YYYY-MM-DD') : '-'),
    },
    {
      title: '用户名称',
      dataIndex: 'username',
      key: 'username',
      align: 'center',
      render: (_, record: Experiences) => record.manager.name,
    },
    {
      title: '操作',
      key: 'action',
      align: 'center',
      render: (_, record: Experiences) => (
        <Space size="middle">
          <Button type="link" onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定要删除该经历吗？"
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
    <ConfigProvider locale={zhCN}>
      {error && (
        <div style={{ color: 'red', padding: '10px 20px' }}>错误: {error.message}</div>
      )}
      <Modal
        title="编辑经历信息"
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

          <Form.Item label="所属用户" name="managerId" rules={[{ required: true }]}>
            <Select allowClear placeholder="请选择用户" loading={userLoading}>
              <Select.Option value={null}>未分配单位</Select.Option>
              {users.map((user) => (
                <Select.Option key={user.id} value={user.id}>
                  {user.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item label="工作或学习名称" name="workName">
            <Input />
          </Form.Item>

          <Form.Item label="地址" name="addressArray">
            <Cascader options={areaData} placeholder="请选择地址" />
          </Form.Item>

          <Form.Item label="时间范围" name="dateRange">
            <RangePicker  showTime style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="创建经历信息"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={handleCreateSubmit}
        confirmLoading={createLoading}
        cancelText="取消"
        okText="确定"
      >
        <Form form={createForm} layout="vertical">
          <Form.Item label="所属用户" name="userManageId" rules={[{ required: true }]}>
            <Select allowClear placeholder="请选择用户" loading={userLoading}>
              <Select.Option value={null}>未分配单位</Select.Option>
              {users.map((user) => (
                <Select.Option key={user.id} value={user.id}>
                  {user.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="工作或学习名称"
            name="workName"
            rules={[{ required: true, message: '请输入工作或学习名称' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="地址"
            name="addressArray"
            rules={[{ required: true, message: '请输入地址' }]}
          >
            <Cascader options={areaData} placeholder="请选择地址" />
          </Form.Item>

          <Form.Item
            label="时间范围"
            name="dateRange"
            rules={[{ required: true, message: '请输入开始时间' }]}
          >
            <RangePicker style={{ width: '100%' }} />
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
        <Form.Item name="workName">
          <Input placeholder="工作或学习名称" allowClear />
        </Form.Item>
        <Form.Item name="address">
          <Input placeholder="请输地址" allowClear />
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
            添加经历
          </Button>
        </Form.Item>
      </Form>

      <Table
        columns={columns}
        dataSource={experiences || []}
        rowKey={(record) => record.id}
        loading={loading || deleteLoading}
        style={{ marginLeft: '20px' }}
      />
    </ConfigProvider>
  );
}

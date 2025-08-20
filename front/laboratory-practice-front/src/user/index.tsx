import { gql, useMutation, useQuery } from '@apollo/client';
import { areaList } from '@vant/area-data';
import {
  Button,
  Cascader,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tooltip,
  Upload,
} from 'antd';
import { useState } from 'react';
import * as XLSX from 'xlsx';

import { GETSKILL_QUERY } from '@/skill/api';
import { GETUNIT_QUERY } from '@/unit/apis';

interface User {
  id: string;
  account: string;
  name: string;
  age: number;
  gender: 'MALE' | 'FEMALE';
  address: string;
  status: boolean;
  unit?: {
    id: number;
    name: string;
  };
  skills?: {
    id: number;
    name: string;
    description: string;
  }[];
}
interface ExcelRow {
  '账号(必填)'?: string;
  '姓名(必填)'?: string;
  '年龄(必填)'?: number | string;
  '性别(男/女)'?: string;
  '地址(省市区)'?: string;
  '是否启用(是/否)'?: string;
}
export const GETUSER_QUERY = gql`
  query GetAllUsers($search: SearchInput) {
    getuser(search: $search) {
      id
      account
      name
      age
      gender
      address
      status
      unit {
        id
        name
      }
      skills {
        id
        name
      }
    }
  }
`;
const DELETE_MUTATION = gql`
  mutation delete($account: String!) {
    delete(account: $account) {
      account
      name
      age
      gender
      address
      status
    }
  }
`;
const UPDATE_MUTATION = gql`
  mutation UpdateUser($updateUserManageInput: UpdateInput!) {
    updateUserManage(updateUserManageInput: $updateUserManageInput) {
      account
      name
      age
      gender
      address
      status
      unit {
        id
        number
        name
      }
    }
  }
`;
const CREATE_MUTATION = gql`
  mutation createUserManage($createUserManageInput: CreateInput!) {
    createUserManage(createUserManageInput: $createUserManageInput) {
      account
      name
      age
      gender
      address
      status
    }
  }
`;
interface SearchInput {
  account?: string;
  name?: string;
}
export const convertAreaData = () => {
  const { province_list, city_list, county_list } = areaList;
  return Object.keys(province_list).map((provinceCode) => {
    const provinceName = province_list[provinceCode];
    const provincePrefix = provinceCode.substring(0, 2);

    const cities = Object.keys(city_list)
      .filter((cityCode) => cityCode.startsWith(provincePrefix))
      .map((cityCode) => {
        const cityName = city_list[cityCode];
        const cityPrefix = cityCode.substring(0, 4);

        const districts = Object.keys(county_list)
          .filter((countyCode) => countyCode.startsWith(cityPrefix))
          .map((countyCode) => ({
            value: countyCode,
            label: county_list[countyCode],
          }));

        return {
          value: cityCode,
          label: cityName,
          children: districts.length > 0 ? districts : undefined,
        };
      });

    return {
      value: provinceCode,
      label: provinceName,
      children: cities,
    };
  });
};
export default function UserManage() {
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [createForm] = Form.useForm();
  const [users, setUsers] = useState<User[]>([]);
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const areaData = convertAreaData();

  const { data: unitsData, loading: unitsLoading } = useQuery(GETUNIT_QUERY, {
    variables: { search: null },
  });
  const { data: skillsData, loading: skillLoading } = useQuery(GETSKILL_QUERY, {
    variables: { search: null },
  });

  const { loading, error, refetch } = useQuery(GETUSER_QUERY, {
    fetchPolicy: 'cache-and-network',
    variables: { search: null },
    onCompleted: (data) => {
      setUsers(data?.getuser || []);
    },
    onError: (err) => message.error(`GraphQL Error: ${err.message}`),
  });

  const handleSearch = (values: { account?: string; name?: string }) => {
    const search: SearchInput = {};
    if (values.account) search.account = values.account;
    if (values.name) search.name = values.name;
    refetch({ search });
  };

  const handleReset = () => {
    form.resetFields();
    refetch({ search: null });
  };

  const [createUser, { loading: createLoading }] = useMutation(CREATE_MUTATION, {
    onCompleted: () => {
      message.success('用户创建成功');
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
      const formattedValues = {
        account: values.account,
        name: values.name,
        age: values.age,
        status: values.status,
        gender: values.gender === '男' ? 'MALE' : 'FEMALE',
        address,
      };

      createUser({
        variables: {
          createUserManageInput: formattedValues,
        },
      });
    });
  };

  // 更新用户的Mutation
  const [updateUser, { loading: updateLoading }] = useMutation(UPDATE_MUTATION, {
    onCompleted: () => {
      message.success('用户信息更新成功');
      setOpen(false);
      refetch();
    },
    onError: (err) => {
      message.error(`更新失败: ${err.message}`);
    },
  });

  // 处理编辑按钮点击
  const handleEdit = (user: User) => {
    setEditingUser(user);
    setOpen(true);
    let addressArray: string[] = [];
    if (user.address) {
      const addressParts = user.address.split(' ');
      const areaMaps = [areaList.province_list, areaList.city_list, areaList.county_list];

      addressArray = addressParts
        .map((part, index) => {
          const areaMap = areaMaps[index];
          return Object.keys(areaMap).find((key) => areaMap[key] === part) || '';
        })
        .filter(Boolean);
    }
    editForm.setFieldsValue({
      ...user,
      gender: user.gender === 'MALE' ? '男' : '女',
      unitId: user.unit?.id || null,
      skillIds: user.skills?.map((skill) => skill.id) || null,
      addressArray,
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
      // 转换性别格式为后端需要的格式
      const formattedValues = {
        ...values,
        unitId: values.unitId ? Number(values.unitId) : null,
        gender: values.gender === '男' ? 'MALE' : 'FEMALE',
        skillIds: values.skillIds?.map((id) => Number(id)) || [],
        address,
      };
      delete formattedValues.addressArray;
      updateUser({
        variables: {
          updateUserManageInput: {
            ...formattedValues,
            // 保留不可编辑的字段
            account: editingUser?.account,
          },
        },
      });
    });
  };

  // 删除用户Mutation
  const [deleteUser, { loading: deleteLoading }] = useMutation(DELETE_MUTATION, {
    onCompleted: () => {
      message.success('用户删除成功');
      refetch();
    },
    onError: (err) => {
      message.error(`删除失败: ${err.message}`);
    },
  });

  const handleDelete = (account: string) => {
    deleteUser({
      variables: { account },
    });
  };

  const downloadTemplate = () => {
    // 创建模板数据
    const templateData = [
      {
        '账号(必填)': '',
        '姓名(必填)': '',
        '年龄(必填)': '',
        '性别(男/女)': '',
        '地址(省市区)': '',
        '是否启用(是/否)': '',
      },
    ];

    // 创建工作簿和工作表
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(templateData);

    // 设置列宽
    const colWidths = [
      { wch: 20 }, // 账号
      { wch: 15 }, // 姓名
      { wch: 8 }, // 年龄
      { wch: 10 }, // 性别
      { wch: 30 }, // 地址
      { wch: 15 }, // 状态
    ];
    ws['!cols'] = colWidths;

    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(wb, ws, '用户模板');

    // 生成Excel文件并下载
    XLSX.writeFile(wb, '用户导入模板.xlsx');
  };

  // 导出所有用户数据到Excel
  const exportToExcel = () => {
    // 准备导出数据
    const exportData = users.map((user) => ({
      账号: user.account,
      姓名: user.name,
      年龄: user.age,
      性别: user.gender === 'MALE' ? '男' : '女',
      地址: user.address || '',
      状态: user.status ? '启用' : '禁用',
      单位: user.unit?.name || '',
      技能: user.skills?.map((skill) => skill.name).join(', ') || '',
    }));

    // 创建工作簿和工作表
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);

    // 设置列宽
    const colWidths = [
      { wch: 20 }, // 账号
      { wch: 15 }, // 姓名
      { wch: 8 }, // 年龄
      { wch: 10 }, // 性别
      { wch: 30 }, // 地址
      { wch: 10 }, // 状态
      { wch: 20 }, // 单位
      { wch: 30 }, // 技能
    ];
    ws['!cols'] = colWidths;

    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(wb, ws, '用户数据');

    // 生成Excel文件并下载
    XLSX.writeFile(wb, '用户数据导出.xlsx');
  };

  // 处理Excel文件上传
  const handleUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        // 获取第一个工作表
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData: ExcelRow[] = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
          message.error('Excel文件中没有数据');
          return;
        }
        // 处理导入数据
        const importResults = {
          total: jsonData.length,
          success: 0,
          error: 0,
          errors: [] as string[],
        };

        // 遍历每行数据
        jsonData.forEach((row, index) => {
          try {
            const account = row['账号(必填)'] || '';
            const name = row['姓名(必填)'] || '';
            const age = row['年龄(必填)'] || 0;
            const gender = row['性别(男/女)'] || '';
            const address = row['地址(省市区)'] || '';
            const status = row['是否启用(是/否)'] || '';

            if (!account || !name || !age) {
              throw new Error('缺少必填字段');
            }

            // 创建用户对象
            const userInput = {
              account,
              name,
              age: Number(age),
              gender: gender === '男' ? 'MALE' : 'FEMALE',
              address,
              status: status === '是' || status === '启用',
            };

            // 调用创建用户API
            createUser({
              variables: {
                createUserManageInput: userInput,
              },
              onCompleted: () => {
                importResults.success++;
              },
              onError: (err) => {
                importResults.error++;
                importResults.errors.push(`第${index + 2}行: ${err.message}`);
              },
            });
          } catch (err) {
            importResults.error++;
            importResults.errors.push(`第${index + 2}行: ${(err as Error).message}`);
          }
        });

        // 显示导入结果
        setTimeout(() => {
          message.success(
            `导入完成！成功: ${importResults.success}, 失败: ${importResults.error}`,
          );
          if (importResults.errors.length > 0) {
            Modal.error({
              title: '导入错误详情',
              content: (
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {importResults.errors.map((err, i) => (
                    <div key={i}>{err}</div>
                  ))}
                </div>
              ),
            });
          }
          setUploadModalVisible(false);
          refetch();
        }, 1000);
      } catch (err) {
        message.error('解析Excel文件失败');
        message.error(`Excel解析错误: ${(err as Error).message}`);
      }
    };
    reader.readAsArrayBuffer(file);
    return false; // 阻止默认上传行为
  };

  const columns = [
    {
      title: '序号',
      key: 'key',
      align: 'center',
      render: (_, __, index) => index + 1, // 使用 render 函数生成序号
    },
    {
      title: '账号',
      dataIndex: 'account',
      key: 'account',
      align: 'center',
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      align: 'center',
    },
    {
      title: '年龄',
      dataIndex: 'age',
      key: 'age',
      align: 'center',
    },
    {
      title: '性别',
      dataIndex: 'gender',
      key: 'gender',
      align: 'center',
      render: (gender: 'MALE' | 'FEMALE') => (gender === 'MALE' ? '男' : '女'),
    },
    {
      title: '地址',
      dataIndex: 'address',
      key: 'address',
      align: 'center',
      render: (_, record: User) => record.address || '-',
    },
    {
      title: '是否启用',
      key: 'status',
      render: (_, record: User) => (record.status ? '启用' : '禁用'),
      align: 'center',
    },
    {
      title: '单位名称',
      key: 'unitName',
      align: 'center',
      render: (_, record: User) => record.unit?.name || '-',
    },
    {
      title: '技能名称',
      key: 'skill',
      align: 'center',
      render: (_, record: User) => {
        if (!record.skills || record.skills.length === 0) {
          return '-';
        }
        const skillNames = record.skills.map((skill) => skill.name);
        const displaySkills = skillNames.slice(0, 2);
        const restSkills = skillNames.slice(2);
        const restCount = restSkills.length;
        return (
          <Space wrap>
            {displaySkills.map((skill, index) => (
              <Tooltip key={index} title={skill}>
                <Button size="small">{skill}</Button>
              </Tooltip>
            ))}

            {restCount > 0 && (
              <Tooltip
                title={
                  <div>
                    {skillNames.map((skill, idx) => (
                      <div key={idx}>{skill}</div>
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
      render: (_, record: User) => (
        <Space size="middle">
          <Button type="link" onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定要删除该用户吗？"
            description="此操作不可逆，请谨慎操作"
            onConfirm={() => handleDelete(record.account)}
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

  const units = unitsData?.getUnits || [];
  const skills = skillsData?.getSkills || [];
  return (
    <>
      {error && (
        <div style={{ color: 'red', padding: '10px 20px' }}>错误: {error.message}</div>
      )}

      <Modal
        title="编辑用户信息"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={handleEditSubmit}
        confirmLoading={updateLoading}
        cancelText="取消"
        okText="确定"
      >
        <Form form={editForm} layout="vertical">
          <Form.Item name="account" hidden>
            <Input hidden />
          </Form.Item>

          <Form.Item
            label="姓名"
            name="name"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="年龄"
            name="age"
            rules={[{ required: true, message: '请输入年龄' }]}
          >
            <InputNumber min={1} max={150} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item label="性别" name="gender" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="男">男</Select.Option>
              <Select.Option value="女">女</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="地址"
            // name="address"
            name="addressArray"
          >
            {/* <Input /> */}
            <Cascader options={areaData} placeholder="请选择地址" />
          </Form.Item>

          <Form.Item label="所属单位" name="unitId">
            <Select allowClear placeholder="请选择单位" loading={unitsLoading}>
              <Select.Option value={null}>未分配单位</Select.Option>
              {units.map((unit) => (
                <Select.Option key={unit.id} value={unit.id}>
                  {unit.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item label="技能" name="skillIds">
            <Select
              allowClear
              placeholder="请选择技能"
              loading={skillLoading}
              mode="multiple"
            >
              <Select.Option value={null}>未分配技能</Select.Option>
              {skills.map((skill) => (
                <Select.Option key={skill.id} value={skill.id}>
                  {skill.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item label="状态" name="status" valuePropName="checked">
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="创建用户信息"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={handleCreateSubmit}
        confirmLoading={createLoading}
        cancelText="取消"
        okText="确定"
      >
        <Form
          form={createForm}
          layout="vertical"
          // initialValues={editingUser || {}}
        >
          <Form.Item label="账号" name="account" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item
            label="姓名"
            name="name"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="年龄"
            name="age"
            rules={[{ required: true, message: '请输入年龄' }]}
          >
            <InputNumber min={1} max={150} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item label="性别" name="gender" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="男">男</Select.Option>
              <Select.Option value="女">女</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item label="地址" name="addressArray">
            <Cascader options={areaData} placeholder="请选择地址" />
          </Form.Item>

          <Form.Item
            label="状态"
            name="status"
            valuePropName="checked"
            initialValue={false}
          >
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="导入用户数据"
        open={uploadModalVisible}
        onCancel={() => setUploadModalVisible(false)}
        footer={null}
      >
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <p>请上传Excel文件导入用户数据</p>
          <Upload accept=".xlsx, .xls" beforeUpload={handleUpload} showUploadList={false}>
            <Button>选择Excel文件</Button>
          </Upload>
          <div style={{ marginTop: '20px' }}>
            <Button type="link" onClick={downloadTemplate}>
              下载Excel模板
            </Button>
          </div>
          <div style={{ marginTop: '10px', color: '#666', fontSize: '12px' }}>
            <p>支持格式: .xlsx, .xls</p>
            <p>文件大小限制: 5MB</p>
          </div>
        </div>
      </Modal>

      <Form
        form={form}
        name="validateOnly"
        layout="inline"
        style={{ margin: '20px' }}
        onFinish={handleSearch}
      >
        <Form.Item name="account">
          <Input placeholder="请输入账号" allowClear />
        </Form.Item>
        <Form.Item name="name">
          <Input placeholder="请输入姓名" allowClear />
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
          <Space>
            <Button onClick={() => setUploadModalVisible(true)}>导入</Button>
            <Button onClick={exportToExcel}>导出</Button>
            <Button onClick={handleCreate} loading={createLoading}>
              添加用户
            </Button>
          </Space>
        </Form.Item>
      </Form>

      <Table
        columns={columns}
        dataSource={users || []}
        rowKey={(record) => record.id}
        loading={loading || deleteLoading}
        style={{ marginLeft: '20px' }}
      />
    </>
  );
}

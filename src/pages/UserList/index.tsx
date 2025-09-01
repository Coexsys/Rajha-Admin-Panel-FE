import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Space, Input, Flex, Button, Table, message, DatePicker, Select } from "antd";
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
// XLSX import removed - using CSV export instead
import styles from "./styles.module.css";

interface User {
  id: number;
  email: string;
  company_name: string;
  role: string;
  type: string;
  created_at: string;
}

interface ApiResponse {
  data: User[];
  total: number;
  current_page: number;
  last_page: number;
}

const { RangePicker } = DatePicker;
const { Option } = Select;

const UsersList = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const path = `${process.env.REACT_APP_BASE_URL || ""}`;
  const image_path = path + "/images/header_logo.jpg";
  const baseURL = `${process.env.REACT_APP_BACKEND_URL || ""}api`;
  const token = localStorage.getItem('cxspsa') || '';

  // State management
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalUsers, setTotalUsers] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchEmail, setSearchEmail] = useState("");
  const [searchCompany, setSearchCompany] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);

  // Fetch users from Laravel API
  const fetchUsers = async (page = 1, size = 10) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: size.toString(),
        ...(searchEmail && { email: searchEmail }),
        ...(searchCompany && { company_name: searchCompany }),
        ...(selectedRole && { role: selectedRole }),
        ...(selectedType && { type: selectedType }),
        ...(dateRange && dateRange[0] && dateRange[1] && {
          date_from: dateRange[0].format('YYYY-MM-DD'),
          date_to: dateRange[1].format('YYYY-MM-DD')
        })
      });

      console.log('Fetching users with params:', params.toString()); // Debug log

      const response = await fetch(`${baseURL}/users?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const data: ApiResponse = await response.json();
      console.log('API Response:', data); // Debug log
      
      setUsers(data.data || []);
      setTotalUsers(data.total || 0);
      
      // Additional debug logs
      console.log('Total users:', data.total);
      console.log('Current page:', data.current_page);
      console.log('Users count:', data.data?.length);
      
    } catch (error) {
      console.error('Error fetching users:', error);
      message.error('Failed to fetch users');
      // Reset states on error
      setUsers([]);
      setTotalUsers(0);
    } finally {
      setLoading(false);
    }
  };

  // Export to CSV (Excel can open CSV files)
  const exportToCSV = async () => {
    try {
      setLoading(true);
      // Fetch all users for export (without pagination)
      const params = new URLSearchParams({
        export: 'true',
        ...(searchEmail && { email: searchEmail }),
        ...(searchCompany && { company_name: searchCompany }),
        ...(selectedRole && { role: selectedRole }),
        ...(selectedType && { type: selectedType }),
        ...(dateRange && dateRange[0] && dateRange[1] && {
          date_from: dateRange[0].format('YYYY-MM-DD'),
          date_to: dateRange[1].format('YYYY-MM-DD')
        })
      });

      const response = await fetch(`${baseURL}/users/export?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to export users');
      }

      const exportData: User[] = await response.json();

      // Prepare CSV content
      const headers = ['Email', 'Company Name', 'Role', 'Type', 'Created At'];
      const csvContent = [
        headers.join(','),
        ...exportData.map(user => [
          `"${user.email}"`,
          `"${user.company_name}"`,
          `"${user.role}"`,
          `"${user.type}"`,
          `"${new Date(user.created_at).toLocaleDateString()}"`
        ].join(','))
      ].join('\n');

      // Create and download CSV file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `users_report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      message.success('CSV file downloaded successfully! (Can be opened in Excel)');
    } catch (error) {
      console.error('Error exporting to CSV:', error);
      message.error('Failed to export data');
    } finally {
      setLoading(false);
    }
  };

  // Table columns configuration
  const columns = [
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      sorter: true,
    },
    {
      title: 'Company Name',
      dataIndex: 'company_name',
      key: 'company_name',
      sorter: true,
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      sorter: true,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      sorter: true,
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      sorter: true,
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
  ];

  // Load users on component mount and when filters change
  useEffect(() => {
    fetchUsers(currentPage, pageSize);
  }, [currentPage, pageSize, searchEmail, searchCompany, selectedRole, selectedType, dateRange]);

  // Handle table changes (pagination, sorting)
  const handleTableChange = (pagination: any, filters: any, sorter: any) => {
    console.log('Table change:', { pagination, filters, sorter }); // Debug log
    
    if (pagination.current !== currentPage) {
      setCurrentPage(pagination.current);
    }
    if (pagination.pageSize !== pageSize) {
      setPageSize(pagination.pageSize);
      // Reset to first page when page size changes
      setCurrentPage(1);
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchEmail("");
    setSearchCompany("");
    setSelectedRole("");
    setSelectedType("");
    setDateRange(null);
    setCurrentPage(1);
  };

  return (
    <Flex style={{ height: "100vh", flexDirection: "column", padding: "20px" }}>
      {/* Header */}
      <Space direction="vertical" size="large" className={styles.side}>

        {/* Filters Section */}
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          <Flex justify="space-between" align="center">
            <h2>Users Management</h2>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={exportToCSV}
              loading={loading}
              size="large"
            >
              Export to CSV
            </Button>
          </Flex>

          {/* Debug Info - Remove this in production */}
          <div style={{ backgroundColor: '#f5f5f5', padding: '10px', marginBottom: '10px', fontSize: '12px' }}>
            <strong>Debug Info:</strong> Total: {totalUsers}, Current Page: {currentPage}, Page Size: {pageSize}, Users: {users.length}
          </div>

          {/* Filter Controls */}
          <Flex gap={16} wrap="wrap" align="center">
            <Input
              placeholder="Search by email"
              prefix={<SearchOutlined />}
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              style={{ width: 200 }}
            />
            
            <Input
              placeholder="Search by company"
              prefix={<SearchOutlined />}
              value={searchCompany}
              onChange={(e) => setSearchCompany(e.target.value)}
              style={{ width: 200 }}
            />
            
            <Select
              placeholder="Filter by role"
              value={selectedRole}
              onChange={setSelectedRole}
              style={{ width: 150 }}
              allowClear
            >
              <Option value="admin">Admin</Option>
              <Option value="user">User</Option>
              <Option value="manager">Manager</Option>
              <Option value="moderator">Moderator</Option>
            </Select>
            
            <Select
              placeholder="Filter by type"
              value={selectedType}
              onChange={setSelectedType}
              style={{ width: 150 }}
              allowClear
            >
              <Option value="premium">Premium</Option>
              <Option value="basic">Basic</Option>
              <Option value="trial">Trial</Option>
            </Select>
            
            <RangePicker
              value={dateRange}
              onChange={setDateRange}
              placeholder={['Start Date', 'End Date']}
            />
            
            <Button onClick={clearFilters}>
              Clear Filters
            </Button>
          </Flex>
        </Space>

        {/* Users Table */}
        <Table
          columns={columns}
          dataSource={users}
          loading={loading}
          rowKey="id"
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: totalUsers,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} users`,
            pageSizeOptions: ['10', '20', '50', '100'],
            // Force show pagination even with few records
            hideOnSinglePage: false,
          }}
          onChange={handleTableChange}
          scroll={{ x: 800 }}
        />

        {/* Footer */}
        <Flex justify="center" gap={8} className={styles.footer}>
          <a href={`${process.env.REACT_APP_BASE_URL || ""}/auth/signin`}>
            Login Here
          </a>
        </Flex>
      </Space>
    </Flex>
  );
};

export default UsersList;
# Google Drive Clone - Hướng dẫn sử dụng

## Thông tin tài khoản đăng nhập

| Thông tin | Giá trị |
|-----------|---------|
| **Tên tài khoản** | `giangvien123` |
| **Email** | `GV@gmail.com` |
| **Mật khẩu** | `123456789` |

## Cách đăng nhập

1. Truy cập: `http://localhost:8080/login`
2. Nhập thông tin:
   - Username: `giangvien123`
   - Password: `123456789`
3. Click **Sign in**

## Hoặc đăng ký tài khoản mới

1. Truy cập: `http://localhost:8080/register`
2. Điền thông tin:
   - Username (tối thiểu 3 ký tự)
   - Email hợp lệ
   - Password (tối thiểu 8 ký tự)
3. Click **Create account**

## Các chức năng chính

| Chức năng | Mô tả |
|-----------|-------|
| 📤 Upload | Click nút "+ Upload" hoặc kéo thả file vào vùng upload |
| 📥 Download | Click nút "Download" bên cạnh file |
| 🗑️ Delete | Click nút "Delete" bên cạnh file hoặc thư mục |
| 📁 Tạo thư mục | Click nút "New Folder", nhập tên và tạo |
| 🔍 Tìm kiếm | Nhập từ khóa vào ô tìm kiếm và nhấn Enter |
| ⋮ Menu 3 chấm | Click vào dấu 3 chấm để hiện menu Download/Delete |

## Yêu cầu hệ thống

- Node.js (phiên bản 18.x trở lên)
- MongoDB Atlas (hoặc MongoDB local)
- Trình duyệt hiện đại (Chrome, Edge, Firefox)

## Cài đặt và chạy project

```bash
# Cài đặt dependencies
npm install


# Hoặc chạy với nodemon (tự động reload)
npm run dev
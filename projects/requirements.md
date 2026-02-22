### Đề tài:

Xây dựng Website quản lý thông tin người tham gia trò chơi trực tuyến

### Mục tiêu

- Xây dựng hệ thống quản lý thông tin người chơi, bao gồm tài khoản, lịch sử chơi, xếp hạng, vật phẩm, v.v.
- Cung cấp API để trò chơi có thể tương tác với hệ thống quản lý dữ liệu người chơi.
- Đảm bảo bảo mật dữ liệu và quyền riêng tư của người dùng.

### Nội dung

- Thiết kế và xây dựng cơ sở dữ liệu quản lý thông tin người chơi.
- Phát triển hệ thống frontend, backend và API kết nối với trò chơi.
- Bảo mật hệ thống, quản lý quyền truy cập và bảo vệ dữ liệu người chơi.

### Công nghệ sử dụng

- Frontend: React.js / Vue.js, TailwindCSS / Bootstrap
- Backend: Django (Python) / FastAPI hoặc Express.js (Node.js)
- API: RESTful API hoặc GraphQL
- Database: PostgreSQL / MySQL / MongoDB
- Authentication: OAuth2, JWT, Keycloak
- Bảo mật: HTTPS (Let's Encrypt), Rate Limiting, Firewall (ModSecurity)
- Log & Giám sát: ELK Stack (Elasticsearch, Logstash, Kibana), Prometheus, Grafana
- Triển khai: Docker, Kubernetes, Linux Server

### Kết quả

- Hệ thống quản lý người chơi hoàn chỉnh: Người dùng có thể đăng ký, đăng nhập, quản lý hồ sơ cá nhân, theo dõi tiến trình chơi, xếp hạng, vật phẩm, bạn bè, v.v.
- Trang quản trị (Admin Dashboard): Quản trị viên có thể theo dõi, quản lý tài khoản người chơi, kiểm soát hoạt động trong trò chơi, xử lý vi phạm và hỗ trợ người dùng.
- API kết nối với trò chơi: Cung cấp API để trò chơi có thể gửi và nhận dữ liệu người chơi theo thời gian thực, đồng bộ hóa thông tin giữa trò chơi và hệ thống quản lý.
- Hệ thống bảo mật và quyền riêng tư: Dữ liệu người chơi được bảo vệ bằng mã hóa, xác thực an toàn (JWT, OAuth2), kiểm soát quyền truy cập, ngăn chặn tấn công phổ biến (SQL Injection, XSS, CSRF).
- Hệ thống giám sát và phân tích dữ liệu: Lưu trữ log hoạt động của người chơi, cung cấp thống kê về số lượng người chơi, tần suất hoạt động, các hành vi đáng ngờ và hiệu suất hệ thống.
- Triển khai và thử nghiệm thực tế: Hệ thống được chạy thử trên máy chủ thực hoặc cloud (AWS, Azure, GCP) để đánh giá hiệu suất, khả năng mở rộng và khả năng chịu tải.

### Công việc cần làm

- Nghiên cứu, làm nghiệp vụ cho game đủ tính năng, đủ để monitor các bước về sau (bài toán)
- Thiết kế CSDL
- Code backend: Python FastAPI / Restful API (các tính năng bảo mật: Authen/Author, JWT, chống SQL Injection,…)
- Code frontend: ReactJS, MUI, TailwindCSS (các tính năng bảo mật: Validate, CORS,…)
- (Sec) Dựng server Keycloak + OAuth2
- (Sec) Cấu hình cert SSL, Nginx (Rate limiting), Firewall
- (Logging & Monitoring): Prometheus, Grafana
- (Deployment): K8s + Linux server
- Đầy đủ các tính năng trong phần công việc cần làm
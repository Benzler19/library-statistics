// routes.jsx
import React from "react"
const routes = [
  { path: "/upload", key: "อัปโหลด", name: "อัปโหลด", component: React.lazy(() => import("./views/upload")) },
  { path: "/e-learning", key: "สื่อ", name: "สื่อ", component: React.lazy(() => import("./views/e-learning")) },
  { path: "/book", key: "หนังสือ", name: "หนังสือ", component: React.lazy(() => import("./views/book")) },
  { path: "/permission", key: "สิทธิ์", name: "สิทธิ์", component: React.lazy(() => import("./views/permission")) },
  { path: "/member", key: "สมาชิก", name: "สมาชิก", component: React.lazy(() => import("./views/member")) },
  { path: "/case", key: "ชั้นหนังสือ", name: "ชั้นหนังสือ", component: React.lazy(() => import("./views/case")) },
  { path: "/reference", key: "รายการอ้างอิง", name: "รายการอ้างอิง", component: React.lazy(() => import("./views/reference")) },
  { path: "/permission", key: "ประเภทการใช้งาน", name: "ประเภทการใช้งาน", component: React.lazy(() => import("./views/permission")) },
  { path: "/borrow-list", key: "รายการยืม-คืน", name: "รายการยืม-คืน", component: React.lazy(() => import("./views/borrow-list")) },
  { path: "/borrow", key: "ยืม-คืน", name: "ยืม-คืน", component: React.lazy(() => import("./views/borrow")) },
  { path: "/book-case", key: "ตู้หนังสือ", name: "ตู้หนังสือ", component: React.lazy(() => import("./views/book-case")) },
  { path: "/book-all", key: "ตู้หนังสือ", name: "ตู้หนังสือ", component: React.lazy(() => import("./views/book-all")) },
  { path: "/barcode", key: "บาร์โค้ด", name: "บาร์โค้ด", exact: true, component: React.lazy(() => import("./views/barcode")) },
  { path: "/report-barcode", key: "รายงานและบาร์โค้ด", name: "รายงานและบาร์โค้ด", exact: true, component: React.lazy(() => import("./views/report-barcode")) },
  { path: "/report-class", key: "รายงานการเข้าใช้ห้องสมุดระดับชั้น", name: "รายงานการเข้าใช้ห้องสมุดระดับชั้น", exact: true, component: React.lazy(() => import("./views/report-class")) },
  { path: "/report-student", key: "รายงานการเช้าใช้ห้องสมุดนักเรียน", name: "รายงานการเช้าใช้ห้องสมุดนักเรียน", exact: true, component: React.lazy(() => import("./views/report-student")) },
  { path: "/", key: "หน้าหลัก", name: "หน้าหลัก", exact: true, component: React.lazy(() => import("./views/home")) },
]
export default routes

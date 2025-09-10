export const layout = [
  {
    view: {
      en: {
        topBorrow:'Top category Borrow',
        borrowList:'Borrow list ',
        totalBorrowList:'Total borrow list ',
        bookList:'Book list ',
        totalBookList:'Total Book list ',
        revertBookList:'Revert book list',
        totalRevertBook:'Total revert book',
        title: "List borrow-revert",
        addBorrow: "Add borrow book",
        permissionBook: "BookPermission",
        show: "Show",
        item: "list",
        table: {
          code: "Borrower ID",
          name: "Borrower's name",
          borrowDate: "Borrowing date",
          setDate: "Return",
          status: "Status",
          management: "Management",
          
        },
        management: {
          detail: "Detail",
          edit: "Edit",
          delete: "Delete",
          print: "Print",
          revert: "Revert book",
        },
      },
      th: {
        topBorrow:'หมวดหมู่ที่มีการยืมมากที่สุด',
        borrowList:'รายการยืม',
        totalBorrowList:'จำนวนรายการที่มี การยืม',
        bookList:'รายการหนังสือทั้งหมด',
        totalBookList:'รายการหนังสือทั้งหมด',
        revertBookList:'รายการยังไม่คืน',
        totalRevertBook:'จำนวนรายการที่ยังไม่คืน',
        title: "รายการยืม-คืน",
        addBorrow: "เพิ่มการยืมหนังสือ",
        permissionBook: "สิทธิ์การยืมแต่ล่ะหมวดหมู่",
        show: "แสดง",
        item: "รายการ",
        table: {
          code: "รหัสผู้ยืม",
          name: "ชื่อผู้ยืม",
          borrowDate: "วันที่ยืม",
          setDate: "กำหนดคืน",
          status: "สถานะ",
          management: "การจัดการ",
          
        },
        management: {
          detail: "รายละเอียด",
          edit: "แก้ไข",
          delete: "ลบ",
          print: "พิมพ์",
          revert: "คืนหนังสือ",
        },
      },
    },
  },
  {
    modal: {
      en: {
        title: {
          titleModalAdd: "Add book borrowing information",
          titleModalEdit: "Edit book borrowing",
          titleModalRevert: "Revert book",
        },
        name: "Borrower's name",
        code: "Borrower ID",
        borrowDate: "Borrow date",
        setDate: "Return",
        dateRevert: "Revert date",
        search: "Search for book code",
        category: "Category",
        subCategories: "Subcategories",
        book: "Book",
        save: "Save",
        cancel: "Cancel",
        warn:{
            finePaid: "Fine paid",
            fine: "Please pay the fine.",
            name: "Borrower's name",
            bookData: "Book information",
            setDate: "Return",
            revertDate: "Revert date",
            checkConfirm: "Are you sure ?",
            itemSave: "Saved successfully !",
            unableSave: {
                title: "An error occurred !",
                text: "Unable to process !"
            }
        }
      },
      th: {
        title: {
          titleModalAdd: "เพิ่มข้อมูลการยืมหนังสือ",
          titleModalEdit: "แก้ไขการยืมหนังสือ",
          titleModalRevert: "คืนหนังสือ",
        },
        name: "ชื่อผู้ยืม",
        code: "รหัสผู้ยืม",
        borrowDate: "วันที่ยืม",
        setDate: "กำหนดคืน",
        dateRevert: "วันที่คืน",
        search: "ค้นหารหัสหนังสือ",
        category: "หมวดหมู่",
        subCategories: "หมวดหมู่ย่อย",
        book: "หนังสือ",
        save: "บันทึก",
        cancel: "ยกเลิก",
        warn:{
            finePaid: "ชำระค่าปรับแล้ว",
            fine: "กรุณาชำระค่าปรับ",
            name: "ชื่อผู้ยืม",
            bookData: "ข้อมูลหนังสือ",
            setDate: "กำหนดคืน",
            revertDate: "วันที่คืน",
            checkConfirm: "คุณแน่ใจหรือไม่ ?",
            itemSave: "บันทึกรายการแล้ว !",
            unableSave: {
                title: "เกิดข้อผิดพลาด !",
                text: "ไม่สามารถดำเนินการได้ !"
            }
        }
      },
    },
  },
];

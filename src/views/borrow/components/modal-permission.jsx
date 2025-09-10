import React, { useState, useEffect } from "react"
import { Dialog, Button ,Checkbox } from "primereact"
import { CategoryModel } from "../../../models"
import Swal from "sweetalert2"
import * as translater from "./translator-permission"

const category_model = new CategoryModel()
const ModalPermission = ({ isShow, onClose }) => {
  const language = localStorage.getItem("language") || "th"
  const translate = translater.permission[language]
  const [state, setState] = useState({
    category: [
      { id: "1", name: "000 เบ็ตเตล็ดหรือความรู้ทั่วไป" },
      { id: "2", name: "100 ปรัชญา" },
      { id: "3", name: "200 ศาสนา" },
      { id: "4", name: "300 สังคมศาสตร์" },
      { id: "5", name: "400 ภาษาศาสตร์" },
      { id: "6", name: "500 วิทยาศาสตร์" },
      { id: "7", name: "600 วิทยาศาสตร์ประยุกต์ หรือเทคโนโลยี" },
      { id: "8", name: "700 ศิลปกรรมและการบันเทิง" },
      { id: "9", name: "800 วรรณคดี" },
      { id: "10", name: "900 ประวัติศาสตร์และภูมิศาสตร์" },
    ],
  })

  useEffect(() => {
    const fetchData = async () => {
      const category = await category_model.getCategoryBy()
      const mergedData = category.data.map((cat) => {
        const enumCategory = state.category.find((e) => e.id == cat.category_id)
        return {
          category_id: cat.category_id,
          is_active: cat.is_active ? true : false,
          name: enumCategory ? enumCategory.name : null,
        }
      })
      setState({ ...state, category: mergedData })
    }
    fetchData()
    return () => {}
  }, [])

  const handleClose = () => onClose()

  const _checkedAll = (e) => {
    const { checked } = e
    let { category } = state
    category.forEach((item) => {
      item.is_active = checked
    })
    setState({ ...state, category })
  }
  const _checkedItem = (e, idx) => {
    const { checked } = e
    let { category } = state
    category[idx].is_active = checked
    setState({ ...state, category })
  }
  const handleSubmit = () => {
    Swal.fire({
      title: `${"ต้องการยืนยันการบันทึกข้อมูล"}`,
      icon: "warning",
      showCancelButton: true,
    }).then(async ({ value }) => {
      if (value) {
        let res = await category_model.updateCategoryBy({ category: state.category })
        if (res.require) {
          Swal.fire({
            title: state.check_ins === 0 ? `${"บันทึกข้อมูลเรียบร้อย"}` : `${"บันทึกข้อมูลเรียบร้อย"}`,
            text: "",
            icon: "success",
            showConfirmButton: false,
            timer: 2000,
          }).then(handleClose())
        } else {
          setState({ ...state, loading: false })
          Swal.fire({
            title: `${"ข้อมูลผิดพลาด"}`,
            text: `${"กรุณาติดต่อแอดมิน"}`,
            icon: "error",
          })
        }
      }
    })
  }

  const footer = () => {
    return (
      <div className="flex w-full justify-end mt-2">
        <Button label="บันทึก" size="small" onClick={handleSubmit}></Button>
        <Button label="ย้อนกลับ" severity="secondary" outlined size="small" onClick={handleClose}></Button>
      </div>
    )
  }
  return (
    <div>
      <Dialog header={translate.header} className="w-[78vh]" visible={isShow} onHide={() => handleClose()} draggable={false} footer={footer}>
        <div className="flex justify-center w-full m-auto">
          <table className="mt-5 p-datatable-table table-bordered font-bold w-3/4 " style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <td className="" width={300}>
                  {translate.categoryName}
                </td>

                <td className="flex" width={90}>
                  <Checkbox
                    checked={state.view}
                    onChange={(e) => {
                      _checkedAll(e, "view")
                      setState({ ...state, view: e.checked })
                    }}
                  />
                  <label className="pl-2 truncate">{translate.selectAll}</label>
                </td>
              </tr>
            </thead>
            <tbody>
              {state.category?.map((item, idx) => {
                return (
                  <tr key={idx} className="border-b ">
                    <td className="py-4">{item.name}</td>
                    <td className="">
                      <Checkbox checked={item.is_active} onChange={(e) => _checkedItem(e, idx)} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Dialog>
    </div>
  )
}

export default ModalPermission

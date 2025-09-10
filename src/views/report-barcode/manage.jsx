import React, { useEffect, useState, useRef } from "react"
import { InputText, Checkbox, Button ,Toast} from "primereact"
import { PermissionModel, RoleModel } from "../../models"
import { useHistory } from "react-router-dom"
import Swal from "sweetalert2"

const permission_model = new PermissionModel()
const role_model = new RoleModel()
const Manage = ({ match, USER, PERMISSION }) => {
  const [state, setState] = useState({
    permission: [],
  })
  const route = useHistory()

  const toast = useRef()
  useEffect(() => {
    const fetchData = async () => {
      let params = match.params.id
      let role = await role_model.getRoleById({ role_id: params })
      let { role_id, role_name } = role.data[0] || {}
      let permission = await permission_model.getPermissionBy({ role_id: params })
      permission.data = permission.data.map((item) => ({
        ...item,
        permission_view: item.permission_view === 1 ? true : false,
        permission_manage: item.permission_manage === 1 ? true : false,
      }))
      setState({
        ...state,
        loading: true,
        permission: permission.data,
        header: params == "insert" ? "เพิ่มประเภทการใช้งาน" : "แก้ไขประเภทการใช้งาน",
        check_ins: params == "insert" ? 0 : 1,
        role_id,
        role_name,
      })
    }
    fetchData()
  }, [])

  const _checkedAll = (e, permissionType) => {
    const { checked } = e
    let { permission } = state
    permission.forEach((item) => {
      if (permissionType === "view") {
        item.permission_view = checked

        if (!checked) {
          item.permission_manage = false
        }
      } else {
        if (checked) item.permission_view = checked

        if (permissionType === "manage") {
          item.permission_manage = checked
        }
      }
    })

    setState({ ...state, permission })
  }
  const _checkedItem = (e, idx, permissionType) => {
    const { checked } = e
    let { permission } = state
    if (permissionType === "view") {
      permission[idx].permission_view = checked

      if (!checked) {
        permission[idx].permission_manage = false
      }
    } else {
      if (checked) permission[idx].permission_view = checked

      if (permissionType === "manage") {
        permission[idx].permission_manage = checked
      }
    }

    setState({ ...state, permissions: permission })
  }
  const checkSubmit = () => {
    if (state.role_name === "" || state.role_name == undefined) {
      toast.current.show({ severity: "warn", summary: "ข้อมูลไม่ครบถ้วน", detail: "กรุณากรอกข้อมูล ชื่อประเภทการใช้งาน", life: 3000 })
      return false
    }
    return true
  }
  const handleSubmit = () => {
    if (checkSubmit()) {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        icon: "warning",
        showCancelButton: true,
      }).then(async ({ value }) => {
        if (value) {
          let res = await permission_model.insertPermission({
            role_id: state.role_id,
            role_name: state.role_name,
            permissions: state.permission.map((item) => ({
              role_id: state.role_id,
              menu_id: item.menu_id,
              permission_view: item.permission_view ? 1 : 0,
              permission_manage: item.permission_manage ? 1 : 0,
            })),
          })
          if (res.require) {
            Swal.fire({
              title: state.check_ins === 0 ? "เพิ่มรายการแล้ว !" : "แก้ไขรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then(route.push("/permission"))
          } else {
            setState({ ...state, loading: false })
            Swal.fire({
              title: "เกิดข้อผิดพลาด !",
              text: "ไม่สามารถดำเนินการได้ !",
              icon: "error",
            })
          }
        }
      })
    }
  }
  return (
    <div>
      <Toast ref={toast}/>
      <div className="flex items-center">
        <img src="/image/list-b.png" className="w-14" alt="" />
        <label className="text-2xl pl-6"> {state.header}</label>
      </div>
      <div className=" bg-slate-50 rounded-md h-full  relative md:min-h-[70vh] mt-6 p-4">
        <div className="flex flex-col">
          <label className="text-thin">ชื่อประเภทการใช้งาน</label>
          <InputText
            value={state.role_name || ""}
            className="w-48 h-8 text-sm"
            placeholder="e.g.นักเรียน"
            onChange={(e) => setState({ ...state, role_name: e.target.value })}
          />
        </div>
        <style>
          {`
              td, th {
                border: 1px solid #394D46;
                text-align: center;
                padding: 8px;
              }`}
        </style>
        <table className="mt-5 p-datatable-table table-bordered font-bold w-full" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <td className="" width={10} rowSpan={2}>
                #
              </td>
              <td className="" width={800} rowSpan={2}>
                ชื่อเมนู
              </td>
              <td className=" " width={10}>
                เรียกดู
              </td>
              <td className="" width={10}>
                จัดการ
              </td>
            </tr>
            <tr>
              <td className="" width={90}>
                <Checkbox
                  checked={state.view}
                  onChange={(e) => {
                    _checkedAll(e, "view")
                    setState({ ...state, view: e.checked })
                  }}
                />
              </td>
              <td className=" " width={90}>
                <Checkbox
                  checked={state.manage}
                  onChange={(e) => {
                    _checkedAll(e, "manage")
                    setState({ ...state, manage: e.checked })
                  }}
                />
              </td>
            </tr>
          </thead>
          <tbody>
            {state.permission?.map((item, idx) => {
              let display_menus = []
              display_menus.push(
                <tr key={idx}>
                  <td>{idx + 1}</td>
                  <td className="!text-left font-thin text-sm">{item.menu_name_en}</td>
                  <td>
                    <Checkbox checked={item.permission_view} onChange={(e) => _checkedItem(e, idx, "view")} />
                  </td>
                  <td>
                    <Checkbox checked={item.permission_manage} onChange={(e) => _checkedItem(e, idx, "manage")} />
                  </td>
                </tr>
              )

              return display_menus
            })}
          </tbody>
        </table>
        <div className="sm:absolute sm:bottom-0 sm:right-0 mt-4 flex justify-end *:m-1">
          <Button severity="primary"  className={"h-8"} label="บันทึก" onClick={handleSubmit} />
          <Button type="" severity="secondary" outlined className={" h-8"} label="ยกเลิก" onClick={() => route.push("/permission")} />
        </div>
      </div>
    </div>
  )
}

export default Manage

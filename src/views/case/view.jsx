import React, { useState, useEffect, useRef } from "react";
import {
  DataTable,
  Card,
  InputText,
  Column,
  Button,
  Menu,
  Dropdown,
} from "primereact";
import Modal from "./component/modal";
import { BookModel, CaseModel, SubcaseModel } from "../../models";
import { Loading, Enum } from "../../components/customComponent";
import Swal from "sweetalert2";
import { translateBook } from "./component/translater";
import { useHistory } from "react-router-dom/";
import ExcelExport from "./component/export-excel";
const language = localStorage.getItem("language") || "th";
const translate = translateBook.view[language];
const case_model = new CaseModel();
const subcase_model = new SubcaseModel();
const View = () => {
  const [state, setState] = useState({
    globalFilter: "",
    dropdown: [{ id: 5 }, { id: 10 }, { id: 15 }, { id: 50 }],
    dropdownParam: 10,
    show_modal: false,
    loading: true,
    enumCategory: Enum.category,
    enumSubCategory: Enum.sub_category,
    selectCategory: "",
    filteredData: [],
    selectSubCategory: "",
    bookOld: "",
    params: {
      pagination: { current: 1, pageSize: 10 },
      filters: {},
      sorter: {
        field: "case_name",
        order: "ASC",
      },
    },
  });

  const history = useHistory();

  const [modalData, setModalData] = useState({
    show: false,
    type: "",
    case_table_uuid: "",
    rowData: null,
  });
  const _fetchData = async (params = state.params) => {
    let casedata = await case_model.getCaseBy({ params });
    let subcasess = await subcase_model.getSubcaseByGroup();
    setState((prevState) => ({
      ...prevState,
      subcasess: subcasess.data,
      casedata: casedata.data,
      filteredData: casedata.data,
      loading: false,
      enumCategory: Enum.category,
      enumSubCategory: Enum.sub_category,
      total: casedata.total,
    }));
  };

  const menuRight = useRef(null);
  useEffect(() => {
    _fetchData();
  }, [state.params]);

  let menu = [
    {
      label: translate.datatableDetail,
      icon: "pi pi-info-circle",
      command: () => {
        history.push(`/case/detail/${state.case_table_uuid}`);
      },
    },
    {
      label: translate.menuEdit,
      icon: "pi pi-file-edit",
      command: () => {
        const selectedCase = state.casedata.find(
          (item) => item.case_table_uuid === state.case_table_uuid
        );
        openModal("case", selectedCase);
      },
    },
    {
      label: translate.menuDelete,
      icon: "pi pi-times-circle",
      command: () => {
        _onDelete(state.case_table_uuid);
      },
    },
  ];

  const openModal = (type, rowData = null) => {
    setModalData({
      show: true,
      type: type,
      case_table_uuid: rowData ? rowData.case_table_uuid : "",
      rowData: rowData,
    });
  };

  const filter = () => {
    const filters = {
      case_name: state.globalFilter,
      description: state.globalFilter,
    };
    const newPagination = {
      ...state.params.pagination,
      current: 1,
    };

    setState({
      ...state,
      params: { ...state.params, filters, pagination: newPagination },
    });
  };

  const header = () => (
    <div className="p-1 flex flex-col md:flex-row justify-center md:justify-between items-center px-3 gap-2">
      <div className="relative">
        <InputText
          value={state.globalFilter}
          className="h-8 w-52"
          placeholder="search..."
          onInput={(e) => setState({ ...state, globalFilter: e.target.value })}
          onKeyPress={(e) => {
            e.code == "Enter" ? filter() : "";
          }}
        />
        <i className="absolute pi pi-search -translate-x-8 translate-y-2 text-slate-500 opacity-50"></i>
      </div>
    </div>
  );

  const footer = () => (
    <div className="p-1 flex justify-end items-center px-3 ">
      <div className="*:mr-4">
        <label className="text-sm">{`${
          state.params.pagination.current
        } of  ${Math.ceil(
          state.total / state.params.pagination.pageSize
        )} `}</label>
        <Button
          text
          icon="pi pi-angle-left"
          className="w-4 h-4"
          disabled={state.params.pagination.current <= 1}
          onClick={() => {
            const newPagination = {
              ...state.params.pagination,
              current: state.params.pagination.current - 1,
            };
            setState({
              ...state,
              params: { ...state.params, pagination: newPagination },
            });
          }}
        />
        <Button
          text
          icon="pi pi-angle-right"
          className="w-4 h-4"
          disabled={
            Math.ceil(state.total / state.params.pagination.pageSize) <=
            state.params.pagination.current
          }
          onClick={() => {
            const newPagination = {
              ...state.params.pagination,
              current: state.params.pagination.current + 1,
            };
            setState({
              ...state,
              params: { ...state.params, pagination: newPagination },
            });
          }}
        />
      </div>
      <div className="flex items-center *:px-2">
        <label>{translate.show}</label>
        <Dropdown
          className="h-8 w-18 "
          value={state.dropdownParam}
          options={state.dropdown}
          onChange={(e) => {
            const newPagination = {
              ...state.params.pagination,
              pageSize: e.value,
            };
            setState({
              ...state,
              dropdownParam: e.value,
              params: { ...state.params, pagination: newPagination },
            });
          }}
          optionLabel="id"
          optionValue="id"
          pt={{ input: { className: "p-1 " } }}
        />
        <label>{translate.list}</label>
      </div>
    </div>
  );
  const _onDelete = (code) => {
    Swal.fire({
      title: translate.sure,
      text: translate.appectsure,
      icon: "warning",
      showCancelButton: true,
    }).then(async ({ value }) => {
      if (value) {
        try {
          const subcases = await subcase_model.getSubcaseBy();
          const relatedSubcases = subcases.data.filter(
            (subcase) => subcase.case_table_uuid === code
          );
          const deleteSubcasePromises = relatedSubcases.map(async (subcase) => {
            return await subcase_model.deleteSubcaseById({
              subcase_table_uuid: subcase.subcase_table_uuid,
            });
          });

          await Promise.all(deleteSubcasePromises);

          const res = await case_model.deleteCaseById({
            case_table_uuid: code,
          });
          if (res.require) {
            Swal.fire({
              title: "ลบรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              location.reload();
            });
          } else {
            Swal.fire({
              title: "เกิดข้อผิดพลาด !",
              text: "ไม่สามารถดำเนินการได้ !",
              icon: "error",
            });
          }
        } catch (error) {
          console.error("Error deleting subcase or case:", error);
          Swal.fire({
            title: "เกิดข้อผิดพลาด !",
            text: "ไม่สามารถดำเนินการได้ !",
            icon: "error",
          });
        }
      }
    });
  };
  const filer = (rowData) => {
  const fild = state.subcasess.filter((item) => rowData.case_table_uuid == item.case_table_uuid).length
  return fild;
}
  return (
    <div>
      <Loading show={state.loading} />
      <label className="text-2xl">{translate.datatableListCase}</label>
      <div className="flex items-center justify-end gap-2 translate-y-8">
        <Button
          className="h-6 text-xs"
          label={translate.addCase}
          severity="success"
          onClick={() => {
            openModal("case");
          }}
        />
        <ExcelExport />
      </div>
      <Card>
        <DataTable
          value={state.casedata}
          rows={100}
          header={header}
          responsiveLayout="stack"
          pt={{ header: { className: "p-0 bg-white" } }}
          footer={footer}
          size="small"
        >
          <Column
            header={translate.datatableNo}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            body={(row, idx) => idx.rowIndex + 1}
          />
          <Column
            header={translate.datatableCaseName}
            field="case_name"
            headerStyle={{ background: "#E2E8F0", color: "black" }}
          />
          <Column
            header={translate.datatableDescription}
            field="description"
            headerStyle={{ background: "#E2E8F0", color: "black" }}
          />
          <Column
            header={translate.numberofbookincase}
            field={filer}
            bodyStyle={{ justifyContent: "center"}}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
          />
          <Column
            header={translate.datatableManage}
            headerStyle={{
              background: "#E2E8F0",
              color: "black",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
            body={(rowData) => (
              <div>
                <Button
                  className="w-6 h-4 rotate-90"
                  severity="secondary"
                  icon="pi pi-ellipsis-v"
                  text
                  onClick={(event) => {
                    if (menuRight.current) {
                      menuRight.current.toggle(event);
                    }
                    setState({
                      ...state,
                      case_table_uuid: rowData.case_table_uuid,
                    });
                  }}
                  aria-controls="popup_menu"
                  aria-haspopup
                />
                <Menu
                  model={menu}
                  popup
                  ref={menuRight}
                  id="popup_menu_right"
                  popupAlignment="right"
                />
              </div>
            )}
          />
        </DataTable>
      </Card>
      <Modal
        show={modalData.show}
        type={modalData.type}
        case_table_uuid={modalData.case_table_uuid}
        rowData={modalData.rowData}
        onClose={() => setModalData({ ...modalData, show: false })}
      />
    </div>
  );
};

export default View;

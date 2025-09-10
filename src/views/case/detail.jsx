import React, { useEffect, useState, useRef } from "react";
import { DataTable, Column, Button, Menu } from "primereact";
import { SubcaseModel } from "../../models";
import { translateBook } from "./component/translater";
import { useParams } from "react-router-dom";
import Modal from "./component/modal";
import Swal from "sweetalert2";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
const subcase_model = new SubcaseModel();
const Detail = () => {
  const { case_table_uuid } = useParams();
  const language = localStorage.getItem("language") || "th";
  const translate = translateBook.detail[language];
  const [state, setState] = useState({
    globalFilter: "",
    dropdown: [{ id: 5 }, { id: 10 }, { id: 15 }, { id: 50 },{ id: 100 }],
    dropdownParam: 10,
    subcase_table_uuid: null,
    params: {
      pagination: { current: 1, pageSize: 10 },
      filters: {},
      sorter: {
        field: "subcase_name",
        order: "ASC",
      },
    },
  });
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [selectedRowData, setSelectedRowData] = useState(null);

  const menuRight = useRef(null);

  useEffect(() => {
    fetchData();
  }, [case_table_uuid, state.params]);

  const fetchData = async (params = state.params) => {
    try {
      const response = await subcase_model.getSubcaseByGroup({ params });
      if (Array.isArray(response.data)) {
        const filterdata = response.data.filter(
          (item) => item.case_table_uuid === case_table_uuid
        );
        setState((prevState) => ({
          ...prevState,
          subcases: filterdata,
          total: response.total,
        }));
      } else {
        console.error("Expected an array but got:", response.data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };
  const filter = () => {
    const filters = {
      subcase_name: state.globalFilter,
      book_name: state.globalFilter,
      book_id: state.globalFilter,
      book_title: state.globalFilter,
      synopsis: state.globalFilter,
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
  const menu = [
    {
      label: translate.menuEdit,
      icon: "pi pi-file-edit",
      command: async () => {
        const selectedData = state.subcases.find(
          (subcase) => subcase.subcase_table_uuid === state.subcase_table_uuid
        );
        setModalType("updateSubcase");
        setSelectedRowData(selectedData);
        setShowModal(true);
      },
    },
    {
      label: translate.menuDelete,
      icon: "pi pi-times-circle",
      command: () => {
        _onDelete(state.subcase_table_uuid);
      },
    },
  ];

  const openModal = (type) => {
    setModalType(type);
    setSelectedRowData(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRowData(null);
    fetchData(); // Refresh data after modal closes
  };

  const _onDelete = (code) => {
    Swal.fire({
      title: translate.sure,
      text: translate.appectsure,
      icon: "warning",
      showCancelButton: true,
    }).then(async ({ value }) => {
      if (value) {
        const res = await subcase_model.deleteSubcaseById({
          subcase_table_uuid: code,
        });
        if (res.require) {
          Swal.fire({
            title: translate.deletefinish,
            text: "",
            icon: "success",
            showConfirmButton: false,
            timer: 2000,
          }).then(() => {
            location.reload();
          });
        } else {
          Swal.fire({
            title: translate.errordelete,
            text: translate.errordeletetext,
            icon: "error",
          });
        }
      }
    });
  };

  return (
    <div>
      <Button
        className="h-10 text-xl font-mono mb-4 "
        label={translate.addsubcase}
        severity="success"
        onClick={() => openModal("subcase")}
      />
      <DataTable
        value={state.subcases}
        // rows={100}
        header={header}
        responsiveLayout="stack"
        pt={{ header: { className: "p-0 bg-white" } }}
        // footer={footer}
        size="small"
      >
        <Column
          header={translate.datatableNo}
          body={(row, idx) => idx.rowIndex + 1}
          headerStyle={{ background: "#E2E8F0", color: "black" }}
        />
        <Column
          field="subcase_name"
          header={translate.casesubname}
          headerStyle={{ background: "#E2E8F0", color: "black" }}
        />
        <Column
          field="book_name"
          header={translate.bookName}
          headerStyle={{ background: "#E2E8F0", color: "black" }}
        />
        <Column
          field="book_id"
          header={translate.bookId}
          headerStyle={{ background: "#E2E8F0", color: "black" }}
        />
        <Column
          field="book_title"
          header={translate.bookTitle}
          headerStyle={{ background: "#E2E8F0", color: "black" }}
        />
        <Column
          field="synopsis"
          header={translate.Synopsis}
          headerStyle={{ background: "#E2E8F0", color: "black" }}
        />
        <Column
          header={translate.datatableManage}
          headerStyle={{ background: "#E2E8F0", color: "black" }}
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
                    subcase_table_uuid: rowData.subcase_table_uuid,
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
      <Modal
        show={showModal}
        type={modalType}
        onClose={closeModal}
        rowData={selectedRowData}
        case_table_uuid={case_table_uuid}
      />
    </div>
  );
};

export default Detail;

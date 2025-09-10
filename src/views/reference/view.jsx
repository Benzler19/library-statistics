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
import { BookModel, CaseModel, SubcaseModel } from "../../models";
import { Loading, Enum } from "../../components/customComponent";
import { translateBook } from "./component/translater";
const language = localStorage.getItem("language") || "th";
const translate = translateBook.view[language];
const book_model = new BookModel();
const View = () => {
  const [state, setState] = useState({
    globalFilter: "",
    dropdown: [{ id: 5 }, { id: 10 }, { id: 15 }, { id: 50 }],
    dropdownParam: 10,
    loading: true,
    type_reference: Enum.type_reference,
    params: {
      pagination: { current: 1, pageSize: 10 },
      filters: {},
      sorter: {
        field: "book_name",
        order: "ASC",
      },
    },
  });

  const _fetchData = async (params = state.params) => {
    let book = await book_model.getBookNewBy({ params });
    setState((prevState) => ({
      ...prevState,
      book: book.data,
      loading: false,
      enumtype_reference: Enum.type_reference,
      total: book.total,
    }));
  };

  useEffect(() => {
    _fetchData();
  }, [state.params]);

  const filter = () => {
    const filters = {
      book_name: state.globalFilter,
      reference: state.globalFilter,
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
  const stCategory = (rowData) => {
    let typereference = ""
    state.enumtype_reference.forEach((e) => {
      if (rowData.type_reference == e.id) {
        typereference = e.name
      }
    })
    return typereference
  }
  return (
    <div>
      <Loading show={state.loading} />
      <label className="text-2xl">{translate.headerReference}</label>
      <div className="flex items-center justify-end gap-2 translate-y-8"></div>
      <Card>
        <DataTable
          value={state.book}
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
            bodyStyle={{ fontSize: "0.9rem" }}
            body={(row, idx) => idx.rowIndex + 1}
          />
          <Column
            header={translate.datatableBookName}
            bodyStyle={{ fontSize: "0.9rem" }}
            field="book_name"
            headerStyle={{ background: "#E2E8F0", color: "black" }}
          />
          <Column
            header={translate.datatabletype}
            bodyStyle={{ fontSize: "0.9rem" }}
            field={stCategory}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
          />
          <Column
            header={translate.datatableReference}
            field="reference"
            bodyStyle={{ fontSize: "0.9rem" }}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
          />
          
        </DataTable>
      </Card>
    </div>
  );
};

export default View;

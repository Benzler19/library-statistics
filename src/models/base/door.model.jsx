import { BaseFetch } from "../main-model";
export default class DoorModel extends BaseFetch {
  getDoorFirstBy = (data) =>
    this.authFetch({
      url: "door/getDoorFirstBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getDoorLastBy = (data) =>
    this.authFetch({
      url: "door/getDoorLastBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getDoorFirstInBy = (data) =>
    this.authFetch({
      url: "door/getDoorFirstInBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getDoorFirstOpenBy = (data) =>
    this.authFetch({
      url: "door/getDoorFirstOpenBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getPersPerson = (data) =>
    this.authFetch({
      url: "door/getPersPerson",
      method: "POST",
      body: JSON.stringify(data),
    });
  getPersPersonByDateRange = (data) =>
    this.authFetch({
      url: "door/getPersPersonByDateRange",
      method: "POST",
      body: JSON.stringify(data),
    });
  getPersPersonLatestBy = (data) =>
    this.authFetch({
      url: "door/getPersPersonLatestBy",
      method: "POST",
      body: JSON.stringify(data),
    });
}

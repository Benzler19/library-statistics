import { BaseFetch } from "../main-model"
export default class CategoryModel extends BaseFetch {
  getCategoryBy = (data) =>
    this.authFetch({
      url: "category/getPermissionCategoryBy",
      method: "POST",
      body: JSON.stringify(data),
    })
  updateCategoryBy = (data) =>
    this.authFetch({
      url: "category/updatePermissionBookBy",
      method: "POST",
      body: JSON.stringify(data),
    })
}

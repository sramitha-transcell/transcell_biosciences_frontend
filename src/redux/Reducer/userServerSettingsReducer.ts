import { 
  USER_SERVER_SETTINGS_LIST_REQUEST,
  USER_SERVER_SETTINGS_LIST_SUCCESS,
  USER_SERVER_SETTINGS_LIST_FAIL,
  USER_SERVER_SETTINGS_DETAILS_REQUEST,
  USER_SERVER_SETTINGS_DETAILS_SUCCESS,
  USER_SERVER_SETTINGS_DETAILS_FAIL,
  USER_SERVER_SETTINGS_CLEAR_SELECTED,
  USER_SERVER_SETTINGS_CREATE_REQUEST,
  USER_SERVER_SETTINGS_CREATE_SUCCESS,
  USER_SERVER_SETTINGS_CREATE_FAIL,
  USER_SERVER_SETTINGS_UPDATE_REQUEST,
  USER_SERVER_SETTINGS_UPDATE_SUCCESS,
  USER_SERVER_SETTINGS_UPDATE_FAIL,
  USER_SERVER_SETTINGS_DELETE_REQUEST,
  USER_SERVER_SETTINGS_DELETE_SUCCESS,
  USER_SERVER_SETTINGS_DELETE_FAIL,
  USER_SERVER_SETTINGS_UPSERT_REQUEST,
  USER_SERVER_SETTINGS_UPSERT_SUCCESS,
  USER_SERVER_SETTINGS_UPSERT_FAIL,
} from "@/redux/Action/actionType";
import type { UserServerSettingsActions } from "@/redux/Action/action";
import type { UserServerSettingsState } from "@/redux/Reducer/initialReducerState";
import { initialUserServerSettingsState } from "@/redux/Reducer/initialReducerState";

export const userServerSettingsReducer = (
  state = initialUserServerSettingsState,
  action: UserServerSettingsActions
): UserServerSettingsState => {
  switch (action.type) {
    case USER_SERVER_SETTINGS_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case USER_SERVER_SETTINGS_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.data?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const limit = paginationSource.per_page ?? paginationSource.limit ?? 10;
        normalizedPagination = {
          totalDocs: paginationSource.totalDocs || paginationSource.totalDocs || 0,
          totalPages: paginationSource.totalPages || paginationSource.totalPages || 0,
          page: pageNo,
          limit: limit,
          hasNextPage: pageNo < (paginationSource.totalPages || paginationSource.totalPages || 1),
          hasPrevPage: pageNo > 1,
          prevPage: pageNo > 1 ? pageNo - 1 : null,
          nextPage: pageNo < (paginationSource.totalPages || paginationSource.totalPages || 1) ? pageNo + 1 : null,
        };
      }
      return { 
        ...state, 
        loading: false, 
        list: payload?.data?.resp || payload?.data || [], 
        pagination: normalizedPagination 
      };
    }
    case USER_SERVER_SETTINGS_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    case USER_SERVER_SETTINGS_DETAILS_REQUEST:
      return { ...state, loading: true, error: null };
    case USER_SERVER_SETTINGS_DETAILS_SUCCESS:
      return { ...state, loading: false, selected: action.payload.data };
    case USER_SERVER_SETTINGS_DETAILS_FAIL:
      return { ...state, loading: false, error: action.payload };
    case USER_SERVER_SETTINGS_CLEAR_SELECTED:
      return { ...state, selected: null };
    case USER_SERVER_SETTINGS_CREATE_REQUEST:
      return { ...state, error: null };
    case USER_SERVER_SETTINGS_CREATE_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, list: [payload.data, ...state.list] };
    }
    case USER_SERVER_SETTINGS_CREATE_FAIL:
      return { ...state, error: action.payload };
    case USER_SERVER_SETTINGS_UPDATE_REQUEST:
      return { ...state, error: null };
    case USER_SERVER_SETTINGS_UPDATE_SUCCESS: {
      const updated = (action.payload as any).data;
      return { ...state, selected: updated, list: state.list.map((e) => (e.id === updated.id ? updated : e)) };
    }
    case USER_SERVER_SETTINGS_UPDATE_FAIL:
      return { ...state, error: action.payload };
    case USER_SERVER_SETTINGS_DELETE_REQUEST:
      return { ...state, error: null };
    case USER_SERVER_SETTINGS_DELETE_SUCCESS:
      return { ...state };
    case USER_SERVER_SETTINGS_DELETE_FAIL:
      return { ...state, error: action.payload };
    case USER_SERVER_SETTINGS_UPSERT_REQUEST:
      return { ...state, error: null };
    case USER_SERVER_SETTINGS_UPSERT_SUCCESS: {
      const upserted = (action.payload as any).data;
      const existingIndex = state.list.findIndex(item => item.id === upserted.id);
      if (existingIndex >= 0) {
        return { 
          ...state, 
          selected: upserted, 
          list: state.list.map((e) => (e.id === upserted.id ? upserted : e)) 
        };
      } else {
        return { 
          ...state, 
          selected: upserted, 
          list: [upserted, ...state.list] 
        };
      }
    }
    case USER_SERVER_SETTINGS_UPSERT_FAIL:
      return { ...state, error: action.payload };
    default:
      return state;
  }
};

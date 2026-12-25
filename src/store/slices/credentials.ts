import { CredentialType } from "@/types/password-credentials";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface credentialModalHelperData {
  mode: "create" | "edit";
  data: CredentialType | null;
}

interface VaultState {
  credentialModal: {
    status: boolean;
    helperData: credentialModalHelperData | null;
  };
  viewPassword: {
    status: boolean;
    helperData: CredentialType | null;
  };
  credentialDetails: {
    status: boolean;
    helperData: CredentialType | null;
  };
  deletePassword: {
    status: boolean;
    helperData: CredentialType | null;
  };
}

const initialState: VaultState = {
  credentialModal: { status: false, helperData: null },
  viewPassword: { status: false, helperData: null },
  credentialDetails: { status: false, helperData: null },
  deletePassword: { status: false, helperData: null },
};

const credentialsSlice = createSlice({
  name: "credentials",
  initialState,
  reducers: {
    openCredentialModal(
      state,
      action: PayloadAction<credentialModalHelperData | null>
    ) {
      state.credentialModal.helperData = action?.payload;
      state.credentialModal.status = true;
    },
    closeCredentialModal(state) {
      state.credentialModal.status = false;
      state.credentialModal.helperData = null;
    },
    openViewPasswordModal(state, action: PayloadAction<CredentialType | null>) {
      state.viewPassword.helperData = action.payload;
      state.viewPassword.status = true;
    },
    closeViewPasswordModal(state) {
      state.viewPassword.status = false;
      state.viewPassword.helperData = null;
    },
    openCredentialDetailsModal(state, action: PayloadAction<CredentialType>) {
      state.credentialDetails.status = true;
      state.credentialDetails.helperData = action.payload;
    },
    closeCredentialDetailsModal(state) {
      state.credentialDetails.status = false;
      state.credentialDetails.helperData = null;
    },
    openDeletePasswordModal(
      state,
      action: PayloadAction<CredentialType | null>
    ) {
      state.deletePassword.helperData = action.payload;
      state.deletePassword.status = true;
    },
    closeDeletePasswordModal(state) {
      state.deletePassword.status = false;
      state.deletePassword.helperData = null;
    },
  },
});

export const {
  openCredentialModal,
  closeCredentialModal,
  openViewPasswordModal,
  closeViewPasswordModal,
  openCredentialDetailsModal,
  closeCredentialDetailsModal,
  openDeletePasswordModal,
  closeDeletePasswordModal,
} = credentialsSlice.actions;

export default credentialsSlice.reducer;

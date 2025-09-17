export interface WhatsAppIntegration {
  id: number;
  company_id: number;
  account_sid: string;
  auth_token: string;
  whatsapp_number: string;
  status: "pending" | "active" | "inactive" | "error";
  config: {
    webhook_url: string;
    webhook_method: string;
    last_error?: string;
    last_error_date?: Date;
  };
  created_at: string;
  updated_at: string;
}

export interface WhatsAppMessage {
  id: number;
  phone: string;
  message: string;
  direction: "incoming" | "outgoing";
  status: "sent" | "delivered" | "read" | "failed";
  created_at: string;
  updated_at: string;
}

export interface WhatsAppIntegrationFormData {
  account_sid: string;
  auth_token: string;
  whatsapp_number: string;
}

export enum IntegrationType {
  WHATSAPP = "WHATSAPP",
  WHATSAPP_API = "WHATSAPP_API",
}

export interface Integration {
  active: boolean;
  companyId: number;
  config: IntegrationWhatsappApiConfig;
  createdAt: string;
  id: number;
  type: IntegrationType;
  updatedAt: string;
}


export interface PhoneNumber {
  verified_name: string;
  code_verification_status: string;
  display_phone_number: string;
  quality_rating: string;
  platform_type: string;
  throughput: {
    level: string;
  }
  webhook_configuration: {
    application: string;
  }
  id: string;
}
export interface IntegrationWhatsappApiConfig {
  instance: Instance;
  hash: string;
  settings: Settings;
  qrcode: QRCode;
}

export interface Instance {
  instanceName: string;
  instanceId: string;
  webhookWaBusiness: string;
  accessTokenWaBusiness: string;
  status: string;
}

export interface Settings {
  rejectCall: boolean;
  msgCall: string;
  groupsIgnore: boolean;
  alwaysOnline: boolean;
  readMessages: boolean;
  readStatus: boolean;
  syncFullHistory: boolean;
}

export interface QRCode {
  pairingCode: string;
  code: string;
  base64: string;
  count: number;
}
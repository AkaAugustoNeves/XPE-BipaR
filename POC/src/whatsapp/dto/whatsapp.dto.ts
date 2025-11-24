export interface CreateSessionDto {
  sessionName: string;
}

export interface SendMessageDto {
  sessionName: string;
  phoneNumber: string;
  message: string;
}

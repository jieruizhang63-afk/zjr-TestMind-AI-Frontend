import type { FormItemRule } from 'element-plus'

export const emailRules: FormItemRule[] = [
  { required: true, message: 'Please enter your email address', trigger: 'blur' },
  {
    type: 'email',
    message: 'Please enter a valid email address',
    trigger: ['blur', 'change'],
  },
]

export const passwordRules: FormItemRule[] = [
  { required: true, message: 'Please enter your password', trigger: 'blur' },
  {
    min: 8,
    max: 16,
    message: 'Password must be 8-16 characters',
    trigger: ['blur', 'change'],
  },
  {
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,16}$/,
    message: 'Must contain uppercase, lowercase, digit, and special character',
    trigger: ['blur', 'change'],
  },
]

export const usernameRules: FormItemRule[] = [
  { required: true, message: 'Please enter a username', trigger: 'blur' },
  {
    min: 3,
    max: 20,
    message: 'Username must be 3-20 characters',
    trigger: ['blur', 'change'],
  },
  {
    pattern: /^[a-zA-Z0-9_]{3,20}$/,
    message: 'Only alphanumeric characters and underscores are allowed',
    trigger: ['blur', 'change'],
  },
]

export const requiredRule: FormItemRule = {
  required: true,
  message: 'This field is required',
  trigger: ['blur', 'change'],
}

export const urlRule: FormItemRule = {
  type: 'url',
  message: 'Please enter a valid URL',
  trigger: ['blur', 'change'],
}

/**
 * Create basic form validation rules for a given field label.
 */
export function createFormRules(field: string): FormItemRule[] {
  return [
    {
      required: true,
      message: `${field} is required`,
      trigger: ['blur', 'change'],
    },
  ]
}

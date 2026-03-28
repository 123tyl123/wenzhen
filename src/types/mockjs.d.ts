declare module 'mockjs' {
  export interface MockData {
    [key: string]: any
  }

  export function mock(template: any): any

  export default {
    mock: (template: any) => any
  }
}

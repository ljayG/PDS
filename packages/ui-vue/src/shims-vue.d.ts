// ESLint(typescript-eslint)는 .vue 파일을 모듈로 읽지 못해 import 결과가 any가 된다. 그때만 쓰이는 선언이다.
// vue-tsc는 실제 .vue 파일을 읽으므로 이 선언 대신 정확한 컴포넌트 타입을 쓴다.
declare module "*.vue" {
  import type { DefineComponent } from "vue";

  const component: DefineComponent;
  export default component;
}

import BasePolicyCustom from '#policies/base_policy'

export default class ExamplePolicy extends BasePolicyCustom {
  protected getRoutePath(): string {
    return '/exemplos'
  }

  protected getEntityName(): string {
    return 'Exemplo'
  }
}

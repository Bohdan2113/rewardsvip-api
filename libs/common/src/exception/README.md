# Exceptions
## Расширяет стандартные классы ошибок Nest

Позволяет добавлять катосмные ошибки и разделять коды ошибок по доменам

## Features

- Проверка уникальности кодов при старте приложения
- Разграничение ошибок по доменам
- Расширяет стандартные классы без необхоимоти добавления класса прослойки
- Поддержка типов
- Валидация ошибки
- Можно переносить из проекта в проект просто скорировав библиотеку
- Легко использовать =)

## Как зарегистрировать новый домен
    1. Добавить новый файд в папку error-domains
    2. Добавить export в index.ts. error-domains->index.ts
    3. Заргистировать домен в error-registry.ts
    
``` ts
// exception/error-registry.ts
const ErrorCodeRegistry = {
  ...AuthErrorCodes,
  ...UserErrorCodes,
  ...PaymentErrorCodes,
  ...SystemErrorCodes,
  ...NewDomainCodes,
};

// Добавить домен в функцию валидации
const ErrorCodeSources = [
  { name: 'AuthErrorCodes', codes: AuthErrorCodes },
  { name: 'UserErrorCodes', codes: UserErrorCodes },
  { name: 'PaymentErrorCodes', codes: PaymentErrorCodes },
  { name: 'SystemErrorCodes', codes: SystemErrorCodes },
  { name: 'NewDomainCodes', codes: NewDomainCodes },
];
```

## Как использовать
``` ts
throw new UnauthorizedException();
// ErrorPayload
throw new UnauthorizedException({code: 'code'});
```

## Dto
``` ts
export class ErrorPayload {
  @IsOptional()
  @Validate(IsValidErrorCodeConstraint)
  code?: ErrorCode;

  @Validate(IsStringOrStringArrayConstraint)
  @Type(() => String, {
    discriminator: {
      property: '__type',
      subTypes: [
        { value: String, name: 'string' },
        { value: Array, name: 'array' },
      ],
    },
  })
  message?: string | string[];;

  @IsObject()
  @IsOptional()
  details?: Record<string, any>;
}
```

## Installation

``` ts
// main.ts
ErrorEngine.register(app)
```

import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, ValidateNested } from 'class-validator';
import { FauxCreatorAdminBody } from 'src/creators/dto/requests/body/faux-creator.admin.body';

export class ImportCreatorsAdminBody {
  @ApiProperty({ type: () => FauxCreatorAdminBody, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => FauxCreatorAdminBody)
  public readonly creators!: FauxCreatorAdminBody[];
}

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CommentsRepository } from '../../infrastructure/comments.repository';
import { UpdateCommentDto } from '../dto/update-comment.dto';
import { DomainException } from '../../../../../core/exceptions/domain-exceptions';
import { DomainExceptionCode } from '../../../../../core/exceptions/domain-exception-codes';
import { CommentsQueryRepository } from '../../infrastructure/query/comments.query-repository';

export class UpdateCommentCommand {
   constructor(
      public readonly commentId: string,
      public readonly dto: UpdateCommentDto,
   ) {}
}

@CommandHandler(UpdateCommentCommand)
export class UpdateCommentUseCase implements ICommandHandler<
   UpdateCommentCommand,
   void
> {
   constructor(
      private readonly commentsQueryRepository: CommentsQueryRepository,
      private readonly commentsRepository: CommentsRepository,
   ) {}

   async execute({ commentId, dto }: UpdateCommentCommand): Promise<void> {
      const comment = await this.commentsQueryRepository.findById(commentId);

      if (!comment) {
         throw new DomainException({
            code: DomainExceptionCode.NotFound,
            message: 'Comment not found',
         });
      }

      if (comment.commentatorInfo.userId !== dto.userId) {
         throw new DomainException({
            code: DomainExceptionCode.Forbidden,
            message: 'Forbidden',
         });
      }

      const updateComment = await this.commentsRepository.update(
         commentId,
         dto,
      );

      if (!updateComment) {
         throw new DomainException({
            code: DomainExceptionCode.NotFound,
            message: 'Comment not found',
         });
      }
   }
}

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { LikesRepository } from '../../../likes/infrastructure/likes.repository';
import { LikeStatus } from '../../../likes/domain/like-status.enum';
import { DomainException } from '../../../../../core/exceptions/domain-exceptions';
import { DomainExceptionCode } from '../../../../../core/exceptions/domain-exception-codes';
import { CommentsQueryRepository } from '../../infrastructure/query/comments.query-repository';
import { UsersQueryRepository } from '../../../../user-accounts/infrastructure/query/users.query-repository';

export class UpdateCommentLikeStatusCommand {
   constructor(
      public readonly commentId: string,
      public readonly userId: string,
      public readonly likeStatus: LikeStatus,
   ) {}
}

@CommandHandler(UpdateCommentLikeStatusCommand)
export class UpdateCommentLikeStatusUseCase implements ICommandHandler<
   UpdateCommentLikeStatusCommand,
   void
> {
   constructor(
      private readonly commentsQueryRepository: CommentsQueryRepository,
      private readonly usersQueryRepository: UsersQueryRepository,
      private readonly likesRepository: LikesRepository,
   ) {}

   async execute({
      commentId,
      userId,
      likeStatus,
   }: UpdateCommentLikeStatusCommand): Promise<void> {
      const comment = await this.commentsQueryRepository.findById(commentId);

      if (!comment) {
         throw new DomainException({
            code: DomainExceptionCode.NotFound,
            message: 'Comment not found',
         });
      }

      const user = await this.usersQueryRepository.findById(userId);

      if (!user) {
         throw new DomainException({
            code: DomainExceptionCode.Unauthorized,
            message: 'User not found',
         });
      }

      const existingLike =
         await this.likesRepository.findByAuthorIdAndCommentId(
            userId,
            commentId,
         );

      const previousStatus = existingLike ?? LikeStatus.None;

      if (previousStatus === likeStatus) {
         return;
      }

      if (likeStatus === LikeStatus.None) {
         if (existingLike) {
            await this.likesRepository.deleteCommentLike(userId, commentId);
         }
         return;
      }

      if (existingLike) {
         await this.likesRepository.updateCommentLike(
            userId,
            commentId,
            likeStatus,
         );
      } else {
         await this.likesRepository.createCommentLike(
            userId,
            commentId,
            likeStatus,
         );
      }
   }
}

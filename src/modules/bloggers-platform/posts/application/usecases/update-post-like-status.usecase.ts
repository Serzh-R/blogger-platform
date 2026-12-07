import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { LikesRepository } from '../../../likes/infrastructure/likes.repository';
import { LikeStatus } from '../../../likes/domain/like-status.enum';
import { DomainException } from '../../../../../core/exceptions/domain-exceptions';
import { DomainExceptionCode } from '../../../../../core/exceptions/domain-exception-codes';
import { UsersQueryRepository } from '../../../../user-accounts/infrastructure/query/users.query-repository';
import { PostsQueryRepository } from '../../infrastructure/query/posts.query-repository';

export class UpdatePostLikeStatusCommand {
   constructor(
      public readonly postId: string,
      public readonly userId: string,
      public readonly likeStatus: LikeStatus,
   ) {}
}

@CommandHandler(UpdatePostLikeStatusCommand)
export class UpdatePostLikeStatusUseCase implements ICommandHandler<
   UpdatePostLikeStatusCommand,
   void
> {
   constructor(
      private readonly usersQueryRepository: UsersQueryRepository,
      private readonly postsQueryRepository: PostsQueryRepository,
      private readonly likesRepository: LikesRepository,
   ) {}

   async execute({
      postId,
      userId,
      likeStatus,
   }: UpdatePostLikeStatusCommand): Promise<void> {
      const post = await this.postsQueryRepository.findById(postId);

      if (!post) {
         throw new DomainException({
            code: DomainExceptionCode.NotFound,
            message: 'Post not found',
         });
      }

      const user = await this.usersQueryRepository.findById(userId);

      if (!user) {
         throw new DomainException({
            code: DomainExceptionCode.Unauthorized,
            message: 'User not found',
         });
      }

      const existingLike = await this.likesRepository.findByAuthorIdAndPostId(
         userId,
         postId,
      );

      const previousStatus = existingLike ?? LikeStatus.None;

      if (previousStatus === likeStatus) {
         return;
      }

      if (likeStatus === LikeStatus.None) {
         if (existingLike) {
            await this.likesRepository.deletePostLike(userId, postId);
         }
         return;
      }

      if (existingLike) {
         await this.likesRepository.updatePostLike(userId, postId, likeStatus);
      } else {
         await this.likesRepository.createPostLike(userId, postId, likeStatus);
      }
   }
}

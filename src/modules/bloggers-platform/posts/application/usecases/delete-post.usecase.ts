import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PostsRepository } from '../../infrastructure/posts.repository';
import { CommentsRepository } from '../../../comments/infrastructure/comments.repository';
import { LikesRepository } from '../../../likes/infrastructure/likes.repository';
import { DomainException } from '../../../../../core/exceptions/domain-exceptions';
import { DomainExceptionCode } from '../../../../../core/exceptions/domain-exception-codes';
import { PostsQueryRepository } from '../../infrastructure/query/posts.query-repository';

export class DeletePostCommand {
   constructor(
      public readonly postId: string,
      public readonly blogId: string,
   ) {}
}

@CommandHandler(DeletePostCommand)
export class DeletePostUseCase implements ICommandHandler<
   DeletePostCommand,
   void
> {
   constructor(
      private readonly postsQueryRepository: PostsQueryRepository,
      private readonly postsRepository: PostsRepository,
      private readonly commentsRepository: CommentsRepository,
      private readonly likesRepository: LikesRepository,
   ) {}

   async execute({ postId, blogId }: DeletePostCommand): Promise<void> {
      const post = await this.postsQueryRepository.findById(postId);

      if (!post || post.blogId !== blogId) {
         throw new DomainException({
            code: DomainExceptionCode.NotFound,
            message: 'Post not found',
         });
      }

      const commentIds = await this.commentsRepository.findIdsByPostIds([
         postId,
      ]);

      await this.likesRepository.deleteByParentIds([postId, ...commentIds]);

      await this.commentsRepository.deleteByPostIds([postId]);

      await this.postsRepository.delete(postId);
   }
}

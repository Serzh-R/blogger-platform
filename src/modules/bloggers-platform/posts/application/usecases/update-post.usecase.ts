import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PostsRepository } from '../../infrastructure/posts.repository';
import { UpdatePostDto } from '../dto/update-post.dto';
import { DomainException } from '../../../../../core/exceptions/domain-exceptions';
import { DomainExceptionCode } from '../../../../../core/exceptions/domain-exception-codes';
import { BlogsQueryRepository } from '../../../blogs/infrastructure/query/blogs.query-repository';

export class UpdatePostCommand {
   constructor(
      public readonly postId: string,
      public readonly dto: UpdatePostDto,
   ) {}
}

@CommandHandler(UpdatePostCommand)
export class UpdatePostUseCase implements ICommandHandler<
   UpdatePostCommand,
   void
> {
   constructor(
      private readonly postsRepository: PostsRepository,
      private readonly blogsQueryRepository: BlogsQueryRepository,
   ) {}

   async execute({ postId, dto }: UpdatePostCommand): Promise<void> {
      const post = await this.postsRepository.findById(postId);

      if (!post || post.blogId !== dto.blogId) {
         throw new DomainException({
            code: DomainExceptionCode.NotFound,
            message: 'Post not found',
         });
      }

      const blog = await this.blogsQueryRepository.findById(dto.blogId);

      if (!blog) {
         throw new DomainException({
            code: DomainExceptionCode.NotFound,
            message: 'Blog not found',
         });
      }

      post.update({
         title: dto.title,
         shortDescription: dto.shortDescription,
         content: dto.content,
         blogId: blog.id,
         blogName: blog.name,
      });

      await this.postsRepository.save(post);
   }
}

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PostsRepository } from '../../../posts/infrastructure/posts.repository';
import { UpdateBlogDomainDto } from '../../domain/dto/update-blog.domain-dto';
import { DomainException } from '../../../../../core/exceptions/domain-exceptions';
import { DomainExceptionCode } from '../../../../../core/exceptions/domain-exception-codes';
import { BlogsRepository } from '../../infrastructure/blogs.repository';

export class UpdateBlogCommand {
   constructor(
      public readonly blogId: string,
      public readonly dto: UpdateBlogDomainDto,
   ) {}
}

@CommandHandler(UpdateBlogCommand)
export class UpdateBlogUseCase implements ICommandHandler<
   UpdateBlogCommand,
   void
> {
   constructor(
      //private readonly blogsQueryRepository: BlogsQueryRepository,
      private readonly blogsRepository: BlogsRepository,
      private readonly postsRepository: PostsRepository,
   ) {}

   async execute({ blogId, dto }: UpdateBlogCommand): Promise<void> {
      const updateBlog = await this.blogsRepository.update(blogId, dto);

      if (!updateBlog) {
         throw new DomainException({
            code: DomainExceptionCode.NotFound,
            message: 'Blog not found',
         });
      }

      await this.postsRepository.updateBlogName(blogId, dto.name);
   }
}

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectModel } from '@nestjs/mongoose';
import { Post } from '../../domain/post.entity';
import type { PostModelType } from '../../domain/post.entity';
import { PostsRepository } from '../../infrastructure/posts.repository';
import { CreatePostDto } from '../dto/create-post.dto';
import { DomainException } from '../../../../../core/exceptions/domain-exceptions';
import { DomainExceptionCode } from '../../../../../core/exceptions/domain-exception-codes';
import { BlogsQueryRepository } from '../../../blogs/infrastructure/query/blogs.query-repository';

export class CreatePostCommand {
   constructor(public readonly dto: CreatePostDto) {}
}

@CommandHandler(CreatePostCommand)
export class CreatePostUseCase implements ICommandHandler<
   CreatePostCommand,
   string
> {
   constructor(
      @InjectModel(Post.name)
      private readonly PostModel: PostModelType,
      private readonly postsRepository: PostsRepository,
      private readonly blogsQueryRepository: BlogsQueryRepository,
   ) {}

   async execute({ dto }: CreatePostCommand): Promise<string> {
      const blog = await this.blogsQueryRepository.findById(dto.blogId);

      if (!blog) {
         throw new DomainException({
            code: DomainExceptionCode.BadRequest,
            message: 'Blog not found',
            extensions: [
               {
                  field: 'blogId',
                  message: 'Blog not found',
               },
            ],
         });
      }

      const post = this.PostModel.createInstance({
         title: dto.title,
         shortDescription: dto.shortDescription,
         content: dto.content,
         blogId: blog.id,
         blogName: blog.name,
      });

      await this.postsRepository.save(post);

      return post._id.toString();
   }
}

type blogViewDtoSql = {
   id: string;
   name: string;
   description: string;
   website_url: string;
   created_at: Date;
   is_membership: boolean;
};

export class BlogViewDto {
   id: string;
   name: string;
   description: string;
   websiteUrl: string;
   createdAt: string;
   isMembership: boolean;

   static mapToView(blog: blogViewDtoSql): BlogViewDto {
      const dto = new BlogViewDto();

      dto.id = blog.id;
      dto.name = blog.name;
      dto.description = blog.description;
      dto.websiteUrl = blog.website_url;
      dto.createdAt = blog.created_at.toISOString();
      dto.isMembership = blog.is_membership;

      return dto;
   }
}

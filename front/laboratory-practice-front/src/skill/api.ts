import { gql } from '@apollo/client';

export const GETSKILL_QUERY = gql`
  query GetAllSkills($search: SearchSkillInput) {
    getSkills(search: $search) {
      id
      name
      description
      createdDate
      manager {
        name
      }
    }
  }
`;

export const DELETESKILL_MUTATION = gql`
  mutation deleteSkill($id: Int!) {
    deleteSkill(id: $id) {
      id
      name
      description
      createdDate
    }
  }
`;

export const CREATESKILL_MUTATION = gql`
  mutation createSkill($createSkill: CreateSkillInput!) {
    createSkill(createSkill: $createSkill) {
      id
      name
      description
      createdDate
    }
  }
`;

export const UPDATESKILL_MUTATION = gql`
  mutation updateSkill($updateSkill: UpdateSkillInput!) {
    updateSkill(updateSkill: $updateSkill) {
      id
      name
      description
      createdDate
    }
  }
`;

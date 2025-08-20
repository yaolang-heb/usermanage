import { gql } from '@apollo/client';

export const GETEXPEXPERIENCE_QUERY = gql`
  query GetAllExperiences($search: SearchExperienceInput) {
    getExperience(search: $search) {
      id
      workName
      address
      startDate
      endDate
      createDate
      manager {
        id
        name
      }
    }
  }
`;

export const DELETEEXPERIENCE_MUTATION = gql`
  mutation deleteExperience($id: Int!) {
    deleteExperience(id: $id) {
      id
      workName
      address
      startDate
      endDate
      createDate
      manager {
        name
      }
    }
  }
`;

export const CREATEEXPERIENCE_MUTATION = gql`
  mutation createExperience(
    $userManageId: Int!
    $createExperienceInput: CreateExperienceInput!
  ) {
    createExperience(
      userManageId: $userManageId
      createExperienceInput: $createExperienceInput
    ) {
      id
      workName
      address
      startDate
      endDate
      createDate
      manager {
        name
      }
    }
  }
`;

export const UPDATEEXPERIENCE_MUTATION = gql`
  mutation updateExperience($updateExperience: UpdateExperienceInput!) {
    updateExperience(updateExperience: $updateExperience) {
      id
      workName
      address
      startDate
      endDate
      createDate
      manager {
        name
      }
    }
  }
`;

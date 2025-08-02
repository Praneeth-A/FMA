import React from 'react';
import {
  Box,
  Button,
  Input,
  Stack,
  Text,
  Link as ChakraLink,
  Heading,
  Field
} from '@chakra-ui/react';
import { Alert, AlertIcon } from '@chakra-ui/alert';

import { useColorMode, useToken } from '@chakra-ui/system';
import { Link as RouterLink, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';

interface RegisterFormData {
  name: string;
  email: string;
  password: string;
}

export const RegisterPage: React.FC = () => {
  const { register: registerUser, isAuthenticated, isLoading, error, clearError } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormData>();
  const { colorMode } = useColorMode();
  const [gray50, gray800, white, gray700] = useToken('colors', ['gray.50', 'gray.800', 'white', 'gray.700']);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (data: RegisterFormData) => {
    clearError();
    await registerUser(data.name, data.email, data.password);
  };

  return (
    <Box
      minH="100vh"
      bg={colorMode === 'light' ? gray50 : gray800}
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <Stack gap={8} mx="auto" maxW="lg" py={12} px={6}>
        <Stack align="center">
          <Heading fontSize="4xl">Create Your Account</Heading>
          <Text fontSize="lg" color="gray.600">
            Join personal finance and manage your money wisely!
          </Text>
        </Stack>
        <Box
          rounded="lg"
          bg={colorMode === 'light' ? white : gray700}
          boxShadow="lg"
          p={8}
        >
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack gap={4}>
              {error && (
                <Alert status="error">
                  <AlertIcon />
                  {error}
                </Alert>
              )}

              <Field.Root>
                <Field.Label>Name</Field.Label>
                <Input
                  type="text"
                  {...register('name', { required: 'Name is required' })}
                />
                {errors.name && (
                  <Field.ErrorText>{errors.name.message}</Field.ErrorText>
                )}
              </Field.Root>

              <Field.Root>
                <Field.Label>Email address</Field.Label>
                <Input
                  type="email"
                  {...register('email', { required: 'Email is required' })}
                />
                {errors.email && (
                  <Field.ErrorText>{errors.email.message}</Field.ErrorText>
                )}
              </Field.Root>

              <Field.Root>
                <Field.Label>Password</Field.Label>
                <Input
                  type="password"
                  {...register('password', { required: 'Password is required' })}
                />
                {errors.password && (
                  <Field.ErrorText>{errors.password.message}</Field.ErrorText>
                )}
              </Field.Root>

              <Stack gap={10}>
                <Button
                  type="submit"
                  bg="blue.400"
                  color="white"
                  _hover={{ bg: 'blue.500' }}
                  loading={isLoading}
                  loadingText="Creating..."
                >
                  Register
                </Button>
              </Stack>
              <Stack pt={6}>
                <Text textAlign="center">
                  Already have an account?{" "}
                  <ChakraLink href="/login" color="blue.400">
                    Sign in
                  </ChakraLink>
                </Text>
              </Stack>
            </Stack>
          </form>
        </Box>
      </Stack>
    </Box>
  );
};


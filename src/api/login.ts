import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { LoginData, LoginResult, VerifyCodeResult, TenantInfo } from './types';
import { UserInfo } from '@/api/system/user/types';
import { genKeyPair } from '@/api/genKeyPair';

// pc端固定客户端授权id
const clientId = import.meta.env.VITE_APP_CLIENT_ID;
const encryptHeader = import.meta.env.VITE_APP_ENCRYPT_HEADER;

/**
 * @param data {LoginData}
 * @returns
 */
export function login(data: LoginData): AxiosPromise<LoginResult> {
  const params = {
    ...data,
    clientId: data.clientId || clientId,
    grantType: data.grantType || 'password'
  };
  return new Promise((resolve, reject) => {
    genKeyPair((uuid, public_key) => {
      request({
        url: '/auth/login',
        headers: {
          isToken: false,
          isEncrypt: true,
          [encryptHeader]: uuid,
          publicKey: public_key
        },
        method: 'post',
        data: params
      })
        .then((res) => {
          resolve(res);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

// 注册方法
export function register(data: any) {
  const params = {
    ...data,
    clientId: clientId,
    grantType: 'password'
  };
  return new Promise((resolve, reject) => {
    genKeyPair((uuid, public_key) => {
      request({
        url: '/auth/register',
        headers: {
          isToken: false,
          isEncrypt: true,
          [encryptHeader]: uuid,
          publicKey: public_key
        },
        method: 'post',
        data: params
      })
        .then((res) => {
          resolve(res);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

/**
 * 注销
 */
export function logout() {
  return request({
    url: '/auth/logout',
    method: 'post'
  });
}

/**
 * 获取验证码
 */
export function getCodeImg(): AxiosPromise<VerifyCodeResult> {
  return request({
    url: '/auth/code',
    headers: {
      isToken: false
    },
    method: 'get',
    timeout: 20000
  });
}

/**
 * 第三方登录
 */
export function callback(data: LoginData): AxiosPromise<any> {
  const LoginData = {
    ...data,
    clientId: clientId,
    grantType: 'social'
  };
  return request({
    url: '/auth/social/callback',
    method: 'post',
    data: LoginData
  });
}

// 获取用户详细信息
export function getInfo(): AxiosPromise<UserInfo> {
  return request({
    url: '/system/user/getInfo',
    method: 'get'
  });
}

// 获取租户列表
export function getTenantList(): AxiosPromise<TenantInfo> {
  return request({
    url: '/auth/tenant/list',
    headers: {
      isToken: false
    },
    method: 'get'
  });
}

/**
 * 首次登录修改密码
 */
export function changePassword(data: {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}): AxiosPromise<LoginResult> {
  return request({
    url: '/auth/changePassword',
    method: 'post',
    data: data
  });
}

/**
 * 在线用户列表
 */
export function getOnlineUserList(params?: any): AxiosPromise<any> {
  return request({
    url: '/auth/online',
    method: 'get',
    params: params
  });
}

/**
 * 强制用户下线
 */
export function forceLogout(tokenId: string): AxiosPromise<any> {
  return request({
    url: `/auth/online/${tokenId}`,
    method: 'delete'
  });
}
